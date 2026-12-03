import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import db from "~/database";
import type { db_executor } from "~/database/types";
import { customer_schema, v_loan_balance } from "../customer/customer.schema";
import {
  installment_schema,
  v_installment_status,
} from "../loan/installment.schema";
import { loan_schema } from "../loan/loan.schema";
import { loan_status_history_schema } from "../loan/loan_status_history.schema";
import { profile_schema } from "../profile/profile.schema";
import { payment_schema } from "./payment.schema";
import { payment_allocation_schema } from "./payment_allocation.schema";

const list_columns = {
  id: payment_schema.id,
  loan_id: payment_schema.loan_id,
  customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
  customer_ci: profile_schema.ci,
  amount: payment_schema.amount,
  method: payment_schema.method,
  kind: payment_schema.kind,
  paid_at: payment_schema.paid_at,
  notes: payment_schema.notes,
};

const base_query = () =>
  db
    .select(list_columns)
    .from(payment_schema)
    .innerJoin(loan_schema, eq(loan_schema.id, payment_schema.loan_id))
    .innerJoin(customer_schema, eq(customer_schema.id, loan_schema.customer_id))
    .innerJoin(
      profile_schema,
      eq(profile_schema.id, customer_schema.profile_id),
    );

export const payment_repository = {
  list: async (filters: {
    q?: string;
    method?: string;
    kind?: string;
    loan_id?: number;
    from?: string;
    to?: string;
    limit: number;
    offset: number;
  }) => {
    const conditions = [isNull(payment_schema.deleted_at)];

    if (filters.q) {
      const term = `%${filters.q}%`;
      const search = or(
        ilike(profile_schema.first_name, term),
        ilike(profile_schema.last_name, term),
        ilike(profile_schema.ci, term),
      );

      if (search) conditions.push(search);
    }

    if (filters.method) {
      conditions.push(
        eq(payment_schema.method, filters.method as "cash" | "qr" | "transfer"),
      );
    }

    if (filters.kind) {
      conditions.push(
        eq(
          payment_schema.kind,
          filters.kind as "payment" | "renewal" | "full_settlement" | "waiver",
        ),
      );
    }

    if (filters.loan_id) {
      conditions.push(eq(payment_schema.loan_id, filters.loan_id));
    }

    if (filters.from) {
      conditions.push(
        gte(payment_schema.paid_at, new Date(`${filters.from}T00:00:00`)),
      );
    }

    if (filters.to) {
      conditions.push(
        lte(payment_schema.paid_at, new Date(`${filters.to}T23:59:59.999`)),
      );
    }

    const where = and(...conditions);

    const data = await base_query()
      .where(where)
      .orderBy(desc(payment_schema.paid_at))
      .limit(filters.limit)
      .offset(filters.offset);

    const [total] = await db
      .select({ total: count() })
      .from(payment_schema)
      .innerJoin(loan_schema, eq(loan_schema.id, payment_schema.loan_id))
      .innerJoin(
        customer_schema,
        eq(customer_schema.id, loan_schema.customer_id),
      )
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, customer_schema.profile_id),
      )
      .where(where);

    return { data, total: total?.total ?? 0 };
  },

  find_payment: async (id: number) => {
    const [row] = await base_query()
      .where(and(eq(payment_schema.id, id), isNull(payment_schema.deleted_at)))
      .limit(1);

    return row ?? null;
  },

  find_allocations: async (payment_id: number) => {
    return await db
      .select({
        id: payment_allocation_schema.id,
        installment_id: payment_allocation_schema.installment_id,
        installment_number: installment_schema.number,
        capital: payment_allocation_schema.capital,
        interest: payment_allocation_schema.interest,
        late_fee: payment_allocation_schema.late_fee,
      })
      .from(payment_allocation_schema)
      .leftJoin(
        installment_schema,
        eq(installment_schema.id, payment_allocation_schema.installment_id),
      )
      .where(
        and(
          eq(payment_allocation_schema.payment_id, payment_id),
          isNull(payment_allocation_schema.deleted_at),
        ),
      );
  },

  find_loan: async (loan_id: number) => {
    const [row] = await db
      .select({
        id: loan_schema.id,
        customer_id: loan_schema.customer_id,
        customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
        customer_ci: profile_schema.ci,
        status: loan_schema.status,
        deactivated_at: loan_schema.deactivated_at,
        balance: v_loan_balance.balance,
        late_fee_due: v_loan_balance.late_fee_due,
      })
      .from(loan_schema)
      .innerJoin(
        customer_schema,
        eq(customer_schema.id, loan_schema.customer_id),
      )
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, customer_schema.profile_id),
      )
      .innerJoin(v_loan_balance, eq(v_loan_balance.loan_id, loan_schema.id))
      .where(and(eq(loan_schema.id, loan_id), isNull(loan_schema.deleted_at)))
      .limit(1);

    return row ?? null;
  },

  find_installments: async (loan_id: number) => {
    return await db
      .select()
      .from(v_installment_status)
      .where(eq(v_installment_status.loan_id, loan_id))
      .orderBy(v_installment_status.number);
  },

  create_payment: async (
    data: typeof payment_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    const [row] = await executor
      .insert(payment_schema)
      .values(data)
      .returning({ id: payment_schema.id });

    return row;
  },

  create_allocations: async (
    data: (typeof payment_allocation_schema.$inferInsert)[],
    executor: db_executor = db,
  ) => {
    await executor.insert(payment_allocation_schema).values(data);
  },

  update_loan_status: async (
    id: number,
    status: "active" | "paid",
    executor: db_executor = db,
  ) => {
    await executor
      .update(loan_schema)
      .set({ status })
      .where(eq(loan_schema.id, id));
  },

  create_history: async (
    data: typeof loan_status_history_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    await executor.insert(loan_status_history_schema).values(data);
  },

  soft_delete_payment: async (id: number, reason: string) => {
    await db
      .update(payment_schema)
      .set({ deleted_at: new Date(), deletion_reason: reason })
      .where(eq(payment_schema.id, id));
  },

  soft_delete_allocations: async (payment_id: number) => {
    await db
      .update(payment_allocation_schema)
      .set({ deleted_at: new Date() })
      .where(eq(payment_allocation_schema.payment_id, payment_id));
  },
};
