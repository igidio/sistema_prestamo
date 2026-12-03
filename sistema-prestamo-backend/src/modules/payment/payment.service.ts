import { ServerError } from "~/classes/server_error";
import { error_messages } from "~/data/error_messages";
import db from "~/database";
import type { session_user } from "../auth/auth.repository"
import { whatsapp_notification_service } from "../notification/whatsapp_notification.service";
import type {
  PaymentCreate,
  PaymentListQuery,
  PaymentWaiver,
} from "./payment.dto";
import { payment_repository } from "./payment.repository";

const round2 = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const get_payment = async (id: number) => {
  const payment = await payment_repository.find_payment(id);

  if (!payment) throw new ServerError(error_messages.payment_not_found, 404);

  const allocations = await payment_repository.find_allocations(id);

  return {
    code: `REC-${String(id).padStart(6, "0")}`,
    ...payment,
    amount: Number(payment.amount),
    allocations: allocations.map((row) => ({
      id: row.id,
      installment_id: row.installment_id,
      installment_number: row.installment_number,
      capital: Number(row.capital),
      interest: Number(row.interest),
      late_fee: Number(row.late_fee),
    })),
  };
};

export const payment_service = {
  list: async (query: PaymentListQuery) => {
    const offset = (query.page - 1) * query.limit;
    const { data, total } = await payment_repository.list({
      q: query.q,
      method: query.method,
      kind: query.kind,
      loan_id: query.loan_id,
      from: query.from,
      to: query.to,
      limit: query.limit,
      offset,
    });

    return {
      data: data.map((row) => ({ ...row, amount: Number(row.amount) })),
      count: total,
      limit: query.limit,
      offset,
      is_last_page: offset + data.length >= total,
    };
  },

  get: get_payment,

  create: async (
    data: PaymentCreate,
    actor: session_user,
    kind_override?: "renewal",
  ) => {
    const loan = await payment_repository.find_loan(data.loan_id);

    if (!loan || loan.status !== "active" || loan.deactivated_at !== null) {
      throw new ServerError(error_messages.loan_not_payable, 409);
    }

    const balance = Number(loan.balance);
    const late_fee_due = Number(loan.late_fee_due);
    const amount = round2(data.amount);

    if (amount > round2(balance + 0.005)) {
      throw new ServerError(error_messages.payment_exceeds_balance, 400);
    }

    if (data.kind === "full_settlement" && amount < round2(balance - 0.005)) {
      throw new ServerError(error_messages.full_settlement_incomplete, 400);
    }

    const installments = await payment_repository.find_installments(
      data.loan_id,
    );

    const allocations: {
      installment_id: number | null;
      capital: number;
      interest: number;
      late_fee: number;
    }[] = [];

    let remaining = amount;
    const late_fee = round2(Math.min(remaining, late_fee_due));

    if (late_fee > 0.005) {
      allocations.push({
        installment_id: null,
        capital: 0,
        interest: 0,
        late_fee,
      });
      remaining = round2(remaining - late_fee);
    }

    for (const installment of installments) {
      if (remaining <= 0.005) break;

      const interest_outstanding = Number(installment.interest_outstanding);
      const capital_outstanding = Number(installment.capital_outstanding);
      const interest = round2(Math.min(remaining, interest_outstanding));
      const capital = round2(
        Math.min(round2(remaining - interest), capital_outstanding),
      );

      if (interest > 0.005 || capital > 0.005) {
        allocations.push({
          installment_id: installment.installment_id,
          capital,
          interest,
          late_fee: 0,
        });
      }

      remaining = round2(remaining - interest - capital);
    }

    if (remaining > 0.01) {
      throw new ServerError(error_messages.payment_exceeds_balance, 400);
    }

    const created = await db.transaction(async (tx) => {
      const payment = await payment_repository.create_payment(
        {
          loan_id: data.loan_id,
          cashier_id: actor.id,
          amount: String(amount),
          method: data.method,
          kind: kind_override ?? data.kind,
          paid_at: data.paid_at ?? new Date(),
          notes: data.notes ?? null,
        },
        tx,
      );

      if (!payment) {
        throw new ServerError(error_messages.internal_error, 500);
      }

      await payment_repository.create_allocations(
        allocations.map((allocation) => ({
          payment_id: payment.id,
          installment_id: allocation.installment_id,
          capital: String(allocation.capital),
          interest: String(allocation.interest),
          late_fee: String(allocation.late_fee),
        })),
        tx,
      );

      if (balance - amount <= 0.005) {
        await payment_repository.update_loan_status(data.loan_id, "paid", tx);
        await payment_repository.create_history(
          {
            loan_id: data.loan_id,
            from_status: "active",
            to_status: "paid",
            reason: "Cobro total",
            changed_by_id: actor.id,
          },
          tx,
        );
      }

      return payment;
    });

    const payment = await get_payment(created.id)

    await whatsapp_notification_service
      .payment_registered(payment.id, actor)
      .catch(() => undefined)

    return payment
  },

  renew: async (loan_id: number, actor: session_user) => {
    const loan = await payment_repository.find_loan(loan_id);

    if (!loan || Number(loan.balance) <= 0.005) {
      throw new ServerError(error_messages.loan_not_payable, 409);
    }

    return await payment_service.create(
      {
        loan_id,
        amount: Number(loan.balance),
        method: "cash",
        kind: "full_settlement",
      },
      actor,
      "renewal",
    );
  },

  waiver: async (data: PaymentWaiver, actor: session_user) => {
    const loan = await payment_repository.find_loan(data.loan_id);

    if (!loan) throw new ServerError(error_messages.not_found, 404);

    const late_fee_due = Number(loan.late_fee_due);

    if (data.amount > late_fee_due + 0.005) {
      throw new ServerError(error_messages.waiver_exceeds_late_fee, 400);
    }

    const created = await db.transaction(async (tx) => {
      const payment = await payment_repository.create_payment(
        {
          loan_id: data.loan_id,
          cashier_id: actor.id,
          amount: "0",
          method: "cash",
          kind: "waiver",
          paid_at: new Date(),
          notes: data.notes,
        },
        tx,
      );

      if (!payment) {
        throw new ServerError(error_messages.internal_error, 500);
      }

      await payment_repository.create_allocations(
        [
          {
            payment_id: payment.id,
            installment_id: null,
            capital: "0",
            interest: "0",
            late_fee: String(-data.amount),
          },
        ],
        tx,
      );

      return payment;
    });

    return await get_payment(created.id);
  },

  cancel: async (id: number, reason: string) => {
    const payment = await payment_repository.find_payment(id);

    if (!payment) throw new ServerError(error_messages.payment_not_found, 404);

    await db.transaction(async (tx) => {
      await payment_repository.soft_delete_allocations(id);
      await payment_repository.soft_delete_payment(id, reason);

      const loan = await payment_repository.find_loan(payment.loan_id);

      if (loan && loan.status === "paid" && Number(loan.balance) > 0.005) {
        await payment_repository.update_loan_status(
          payment.loan_id,
          "active",
          tx,
        );
        await payment_repository.create_history(
          {
            loan_id: payment.loan_id,
            from_status: "paid",
            to_status: "active",
            reason: "Anulación de cobro",
            changed_by_id: null,
          },
          tx,
        );
      }
    });

    return { message: "Cobro anulado." };
  },
};
