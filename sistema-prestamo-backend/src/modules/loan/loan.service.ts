import { ServerError } from "~/classes/server_error";
import { error_messages } from "~/data/error_messages";
import db from "~/database";
import type { session_user } from "../auth/auth.repository";
import { customer_repository } from "../customer/customer.repository";
import type {
  LoanCreate,
  LoanListQuery,
  LoanRenew,
  LoanUpdate,
} from "./loan.dto";
import { loan_repository } from "./loan.repository";
import { whatsapp_notification_service } from "../notification/whatsapp_notification.service";
import { payment_service } from "../payment/payment.service";

const round2 = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const add_months = (date: string, months: number) => {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const last_day = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();

  target.setUTCDate(Math.min(day, last_day));

  return target.toISOString().slice(0, 10);
};

const map_loan = (
  row: NonNullable<Awaited<ReturnType<typeof loan_repository.find>>>,
) => ({
  ...row,
  amount: Number(row.amount),
  balance: Number(row.balance),
  late_fee_due: Number(row.late_fee_due),
  monthly_rate: Number(row.monthly_rate),
  late_daily_rate: Number(row.late_daily_rate),
  days_overdue: row.days_overdue ?? 0,
  is_overdue: row.is_overdue ?? false,
});

const get_loan = async (id: number) => {
  const loan = await loan_repository.find(id);

  if (!loan) throw new ServerError(error_messages.not_found, 404);

  const [installments, collaterals, payments, history] = await Promise.all([
    loan_repository.find_installments(id),
    loan_repository.find_collaterals(id),
    loan_repository.find_payments(id),
    loan_repository.find_history(id),
  ]);

  return {
    ...map_loan(loan),
    installments: installments.map((row) => ({
      id: row.installment_id,
      loan_id: row.loan_id,
      number: row.number,
      due_date: row.due_date,
      capital_due: Number(row.capital_due),
      interest_due: Number(row.interest_due),
      capital_paid: Number(row.capital_paid),
      interest_paid: Number(row.interest_paid),
      capital_outstanding: Number(row.capital_outstanding),
      interest_outstanding: Number(row.interest_outstanding),
      days_overdue: row.days_overdue ?? 0,
      late_fee: Number(row.late_fee),
      status: row.status,
    })),
    collaterals: collaterals.map((row) => ({
      ...row,
      appraised_value: Number(row.appraised_value),
    })),
    payments: payments.map((row) => ({
      id: row.id,
      loan_id: row.loan_id,
      amount: Number(row.amount),
      method: row.method,
      kind: row.kind,
      paid_at: row.paid_at,
      notes: row.notes,
      deactivated_at: row.deactivated_at,
    })),
    history,
  };
};

export const loan_service = {
  list: async (query: LoanListQuery) => {
    const offset = (query.page - 1) * query.limit;
    const { data, total } = await loan_repository.list({
      q: query.q,
      status: query.status,
      customer_id: query.customer_id,
      from: query.from,
      to: query.to,
      limit: query.limit,
      offset,
    });

    return {
      data: data.map((row) => map_loan(row)),
      count: total,
      limit: query.limit,
      offset,
      is_last_page: offset + data.length >= total,
    };
  },

  get: get_loan,

  balance: async (id: number) => {
    const loan = await get_loan(id);

    return {
      loan_id: loan.id,
      balance: loan.balance,
      late_fee_due: loan.late_fee_due,
      days_overdue: loan.days_overdue,
      is_overdue: loan.is_overdue,
      installments: loan.installments,
    };
  },

  contract: async (id: number) => {
    const loan = await get_loan(id);

    return {
      code: `#${String(loan.id).padStart(4, "0")}`,
      ...loan,
    };
  },

  create: async (
    data: LoanCreate,
    actor: session_user,
    allow_overdue = false,
  ) => {
    const customer = await customer_repository.find(data.customer_id);

    if (!customer) throw new ServerError(error_messages.not_found, 404);

    if (customer.deactivated_at || customer.profile_deactivated_at) {
      throw new ServerError(error_messages.customer_inactive, 409);
    }

    if (customer.has_overdue_loan && actor.role !== "admin" && !allow_overdue) {
      throw new ServerError(error_messages.customer_overdue, 409);
    }

    const type = await loan_repository.find_type(data.guarantee_type_id);

    if (!type || type.deactivated_at) {
      throw new ServerError(error_messages.type_inactive, 409);
    }

    const rate = await loan_repository.find_rate(type.id, data.term_months);

    if (!rate) {
      throw new ServerError(error_messages.rate_not_found, 409);
    }

    const max_amount = Number(type.max_amount);

    if (max_amount > 0 && data.amount > max_amount) {
      throw new ServerError(error_messages.amount_exceeds_max, 400);
    }

    const appraised = data.collaterals.reduce(
      (sum, item) => sum + Number(item.appraised_value),
      0,
    );
    const allowed = round2(
      (appraised * Number(type.max_loan_percentage)) / 100,
    );

    if (data.amount > allowed) {
      throw new ServerError(error_messages.amount_exceeds_appraisal, 400);
    }

    const monthly_rate = Number(rate.monthly_rate);
    const total_interest = round2(
      (data.amount * monthly_rate * data.term_months) / 100,
    );
    const monthly_interest = round2((data.amount * monthly_rate) / 100);

    const plan: {
      number: number;
      due_date: string;
      capital: number;
      interest: number;
    }[] = [];

    if (data.payment_modality === "single_payment") {
      plan.push({
        number: 1,
        due_date: add_months(data.start_date, data.term_months),
        capital: round2(data.amount),
        interest: total_interest,
      });
    } else {
      let capital_accum = 0;
      let interest_accum = 0;

      for (let number = 1; number <= data.term_months; number += 1) {
        const capital =
          number === data.term_months
            ? round2(data.amount - capital_accum)
            : round2(data.amount / data.term_months);
        const interest =
          number === data.term_months
            ? round2(total_interest - interest_accum)
            : monthly_interest;

        capital_accum = round2(capital_accum + capital);
        interest_accum = round2(interest_accum + interest);
        plan.push({
          number,
          due_date: add_months(data.start_date, number),
          capital,
          interest,
        });
      }
    }

    const due_date = plan[plan.length - 1].due_date;
    const notes =
      customer.has_overdue_loan && actor.role === "admin"
        ? [data.notes, "Cliente con préstamo vencido al otorgar."]
            .filter(Boolean)
            .join(" ")
        : (data.notes ?? null);

    const created = await db.transaction(async (tx) => {
      const loan = await loan_repository.create_loan(
        {
          customer_id: data.customer_id,
          guarantee_type_id: type.id,
          advisor_id: actor.id,
          amount: String(data.amount),
          term_months: data.term_months,
          payment_modality: data.payment_modality,
          monthly_rate: String(monthly_rate),
          late_daily_rate: String(type.late_daily_rate),
          start_date: data.start_date,
          due_date,
          status: "active",
          notes,
        },
        tx,
      );

      if (!loan) throw new ServerError(error_messages.internal_error, 500);

      await loan_repository.create_installments(
        plan.map((item) => ({
          loan_id: loan.id,
          number: item.number,
          due_date: item.due_date,
          capital_due: String(item.capital),
          interest_due: String(item.interest),
        })),
        tx,
      );

      for (const item of data.collaterals) {
        const collateral = await loan_repository.create_collateral(
          {
            loan_id: loan.id,
            guarantee_type_id: item.guarantee_type_id ?? type.id,
            description: item.description,
            brand: item.brand ?? null,
            model: item.model ?? null,
            appraised_value: String(item.appraised_value),
            location: item.location,
            custody_status: "in_custody",
            received_at: item.received_at,
            condition_notes: item.condition_notes ?? null,
            created_by_id: actor.id,
          },
          tx,
        );

        if (!collateral) {
          throw new ServerError(error_messages.internal_error, 500);
        }

        if (item.serial) {
          await loan_repository.create_serial(
            {
              collateral_id: collateral.id,
              kind: item.serial.kind,
              value: item.serial.value,
              detail: item.serial.detail ?? null,
            },
            tx,
          );
        }

        for (const [index, photo] of (item.photos ?? []).entries()) {
          await loan_repository.create_photo(
            {
              collateral_id: collateral.id,
              path: photo.path,
              caption: photo.caption ?? null,
              sort_order: index,
            },
            tx,
          );
        }
      }

      await loan_repository.create_history(
        {
          loan_id: loan.id,
          from_status: null,
          to_status: "active",
          reason: "Creación",
          changed_by_id: actor.id,
        },
        tx,
      );

      return loan;
    });

    const loan = await get_loan(created.id)

    await whatsapp_notification_service
      .loan_granted(loan.id, actor)
      .catch(() => undefined)

    return loan
  },

  update: async (id: number, data: LoanUpdate) => {
    const loan = await get_loan(id);

    if (data.due_date && data.due_date < loan.start_date) {
      throw new ServerError(error_messages.invalid_due_date, 400);
    }

    if (data.due_date) {
      const last = await loan_repository.find_last_installment(id);

      await db.transaction(async (tx) => {
        await loan_repository.update_loan(id, { due_date: data.due_date }, tx);

        if (last) {
          await loan_repository.update_installment(
            last.id,
            { due_date: data.due_date },
            tx,
          );
        }
      });
    }

    if (data.notes !== undefined) {
      await loan_repository.update_loan(id, { notes: data.notes });
    }

    return await get_loan(id);
  },

  renew: async (id: number, data: LoanRenew, actor: session_user) => {
    const old = await get_loan(id);

    if (old.status !== "active" || old.deactivated_at) {
      throw new ServerError(error_messages.loan_not_payable, 409);
    }

    const collaterals = old.collaterals.map((item) => ({
      description: item.description,
      appraised_value: item.appraised_value,
      location: item.location,
      received_at: new Date().toISOString().slice(0, 10),
      brand: item.brand ?? undefined,
      model: item.model ?? undefined,
      condition_notes: item.condition_notes ?? undefined,
      serial: item.serial_value
        ? {
            kind: (item.serial_kind ?? "other") as
              "vehicle" | "mobile" | "laptop" | "other",
            value: item.serial_value,
            detail: item.serial_detail ?? undefined,
          }
        : undefined,
      photos: item.photos.map((photo) => ({
        path: photo.path,
        caption: photo.caption ?? undefined,
      })),
    }));

    const created = await loan_service.create(
      {
        customer_id: old.customer_id,
        guarantee_type_id: data.guarantee_type_id,
        amount: data.amount,
        term_months: data.term_months,
        payment_modality: data.payment_modality,
        start_date: data.start_date,
        notes: data.notes,
        collaterals,
      },
      actor,
      true,
    );

    await payment_service.renew(id, actor);

    return created;
  },

  deactivate: async (id: number, reason: string) => {
    const loan = await get_loan(id);

    await loan_repository.update_loan(id, {
      deactivated_at: loan.deactivated_at ? null : new Date(),
      deactivation_reason: loan.deactivated_at ? null : reason,
    });

    return await get_loan(id);
  },

  remove: async (id: number, reason: string) => {
    await get_loan(id);

    if (await loan_repository.has_payments(id)) {
      throw new ServerError(error_messages.loan_has_payments, 409);
    }

    await loan_repository.soft_delete(id, reason);

    return { message: "Préstamo anulado." };
  },
};
