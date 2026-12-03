import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import db from "~/database";
import type { db_executor } from "~/database/types";
import { app_user_schema } from "../user/app_user.schema";
import { customer_schema } from "../customer/customer.schema";
import { v_loan_balance } from "../customer/customer.schema";
import { profile_schema } from "../profile/profile.schema";
import { collateral_schema } from "../collateral/collateral.schema";
import { collateral_photo_schema } from "../collateral/collateral_photo.schema";
import { serial_schema } from "../collateral/serial.schema";
import { guarantee_type_schema } from "../guarantee_type/guarantee_type.schema";
import { guarantee_type_rate_schema } from "../guarantee_type/guarantee_type_rate.schema";
import { installment_schema, v_installment_status } from "./installment.schema";
import { loan_schema } from "./loan.schema";
import { loan_status_history_schema } from "./loan_status_history.schema";
import { payment_schema } from "../payment/payment.schema";

const list_columns = {
  id: loan_schema.id,
  customer_id: loan_schema.customer_id,
  customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
  customer_ci: profile_schema.ci,
  amount: loan_schema.amount,
  status: loan_schema.status,
  start_date: loan_schema.start_date,
  due_date: loan_schema.due_date,
  term_months: loan_schema.term_months,
  payment_modality: loan_schema.payment_modality,
  monthly_rate: loan_schema.monthly_rate,
  late_daily_rate: loan_schema.late_daily_rate,
  notes: loan_schema.notes,
  created_at: loan_schema.created_at,
  balance: v_loan_balance.balance,
  late_fee_due: v_loan_balance.late_fee_due,
  days_overdue: v_loan_balance.days_overdue,
  is_overdue: v_loan_balance.is_overdue,
  deactivated_at: loan_schema.deactivated_at,
  guarantee_type_id: loan_schema.guarantee_type_id,
  guarantee_type_name: guarantee_type_schema.name,
};

const base_query = () =>
  db
    .select(list_columns)
    .from(loan_schema)
    .innerJoin(customer_schema, eq(customer_schema.id, loan_schema.customer_id))
    .innerJoin(
      profile_schema,
      eq(profile_schema.id, customer_schema.profile_id),
    )
    .innerJoin(
      guarantee_type_schema,
      eq(guarantee_type_schema.id, loan_schema.guarantee_type_id),
    )
    .innerJoin(v_loan_balance, eq(v_loan_balance.loan_id, loan_schema.id));

export const loan_repository = {
  list: async (filters: {
    q?: string;
    status?: string;
    customer_id?: number;
    from?: string;
    to?: string;
    limit: number;
    offset: number;
  }) => {
    const conditions = [isNull(loan_schema.deleted_at)];

    if (filters.q) {
      const term = `%${filters.q}%`;
      const search = or(
        ilike(profile_schema.first_name, term),
        ilike(profile_schema.last_name, term),
        ilike(profile_schema.ci, term),
      );

      if (search) conditions.push(search);
    }

    if (filters.status === "overdue") {
      conditions.push(eq(loan_schema.status, "active"));
      conditions.push(eq(v_loan_balance.is_overdue, true));
      conditions.push(gt(v_loan_balance.balance, "0"));
    } else if (filters.status) {
      conditions.push(
        eq(
          loan_schema.status,
          filters.status as "active" | "paid" | "guarantee_executed",
        ),
      );
    }

    if (filters.customer_id) {
      conditions.push(eq(loan_schema.customer_id, filters.customer_id));
    }

    if (filters.from)
      conditions.push(gte(loan_schema.start_date, filters.from));
    if (filters.to) conditions.push(lte(loan_schema.start_date, filters.to));

    const where = and(...conditions);

    const data = await base_query()
      .where(where)
      .orderBy(desc(loan_schema.created_at))
      .limit(filters.limit)
      .offset(filters.offset);

    const [total] = await db
      .select({ total: count() })
      .from(loan_schema)
      .innerJoin(
        customer_schema,
        eq(customer_schema.id, loan_schema.customer_id),
      )
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, customer_schema.profile_id),
      )
      .innerJoin(
        guarantee_type_schema,
        eq(guarantee_type_schema.id, loan_schema.guarantee_type_id),
      )
      .innerJoin(v_loan_balance, eq(v_loan_balance.loan_id, loan_schema.id))
      .where(where);

    return { data, total: total?.total ?? 0 };
  },

  find: async (id: number) => {
    const [row] = await base_query()
      .where(and(eq(loan_schema.id, id), isNull(loan_schema.deleted_at)))
      .limit(1);

    return row ?? null;
  },

  find_installments: async (loan_id: number) => {
    return await db
      .select()
      .from(v_installment_status)
      .where(eq(v_installment_status.loan_id, loan_id))
      .orderBy(asc(v_installment_status.number));
  },

  find_collaterals: async (loan_id: number) => {
    const rows = await db
      .select({
        id: collateral_schema.id,
        description: collateral_schema.description,
        brand: collateral_schema.brand,
        model: collateral_schema.model,
        appraised_value: collateral_schema.appraised_value,
        location: collateral_schema.location,
        custody_status: collateral_schema.custody_status,
        received_at: collateral_schema.received_at,
        returned_at: collateral_schema.returned_at,
        condition_notes: collateral_schema.condition_notes,
        serial_kind: serial_schema.kind,
        serial_value: serial_schema.value,
        serial_detail: serial_schema.detail,
      })
      .from(collateral_schema)
      .leftJoin(
        serial_schema,
        eq(serial_schema.collateral_id, collateral_schema.id),
      )
      .where(
        and(
          eq(collateral_schema.loan_id, loan_id),
          isNull(collateral_schema.deleted_at),
        ),
      );

    const photos = await db
      .select()
      .from(collateral_photo_schema)
      .where(isNull(collateral_photo_schema.deleted_at));

    return rows.map((row) => ({
      ...row,
      photos: photos.filter((photo) => photo.collateral_id === row.id),
    }));
  },

  find_payments: async (loan_id: number) => {
    return await db
      .select()
      .from(payment_schema)
      .where(
        and(
          eq(payment_schema.loan_id, loan_id),
          isNull(payment_schema.deleted_at),
        ),
      )
      .orderBy(desc(payment_schema.paid_at));
  },

  find_history: async (loan_id: number) => {
    return await db
      .select({
        id: loan_status_history_schema.id,
        from_status: loan_status_history_schema.from_status,
        to_status: loan_status_history_schema.to_status,
        reason: loan_status_history_schema.reason,
        created_at: loan_status_history_schema.created_at,
        changed_by: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
      })
      .from(loan_status_history_schema)
      .leftJoin(
        app_user_schema,
        eq(app_user_schema.id, loan_status_history_schema.changed_by_id),
      )
      .leftJoin(
        profile_schema,
        eq(profile_schema.id, app_user_schema.profile_id),
      )
      .where(eq(loan_status_history_schema.loan_id, loan_id))
      .orderBy(asc(loan_status_history_schema.created_at));
  },

  has_payments: async (loan_id: number) => {
    const [row] = await db
      .select({ total: count() })
      .from(payment_schema)
      .where(
        and(
          eq(payment_schema.loan_id, loan_id),
          isNull(payment_schema.deleted_at),
        ),
      );

    return (row?.total ?? 0) > 0;
  },

  find_rate: async (type_id: number, term: number) => {
    const [row] = await db
      .select()
      .from(guarantee_type_rate_schema)
      .where(
        and(
          eq(guarantee_type_rate_schema.guarantee_type_id, type_id),
          lte(guarantee_type_rate_schema.min_months, term),
          gte(guarantee_type_rate_schema.max_months, term),
          isNull(guarantee_type_rate_schema.deleted_at),
          isNull(guarantee_type_rate_schema.deactivated_at),
        ),
      )
      .limit(1);

    return row ?? null;
  },

  find_type: async (id: number) => {
    const [row] = await db
      .select()
      .from(guarantee_type_schema)
      .where(
        and(
          eq(guarantee_type_schema.id, id),
          isNull(guarantee_type_schema.deleted_at),
        ),
      )
      .limit(1);

    return row ?? null;
  },

  create_loan: async (
    data: typeof loan_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    const [row] = await executor
      .insert(loan_schema)
      .values(data)
      .returning({ id: loan_schema.id });

    return row;
  },

  create_installments: async (
    data: (typeof installment_schema.$inferInsert)[],
    executor: db_executor = db,
  ) => {
    await executor.insert(installment_schema).values(data);
  },

  create_collateral: async (
    data: typeof collateral_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    const [row] = await executor
      .insert(collateral_schema)
      .values(data)
      .returning({ id: collateral_schema.id });

    return row;
  },

  create_serial: async (
    data: typeof serial_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    await executor.insert(serial_schema).values(data);
  },

  create_photo: async (
    data: typeof collateral_photo_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    await executor.insert(collateral_photo_schema).values(data);
  },

  create_history: async (
    data: typeof loan_status_history_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    await executor.insert(loan_status_history_schema).values(data);
  },

  update_loan: async (
    id: number,
    data: Partial<typeof loan_schema.$inferInsert>,
    executor: db_executor = db,
  ) => {
    await executor.update(loan_schema).set(data).where(eq(loan_schema.id, id));
  },

  find_last_installment: async (loan_id: number) => {
    const [row] = await db
      .select()
      .from(installment_schema)
      .where(
        and(
          eq(installment_schema.loan_id, loan_id),
          isNull(installment_schema.deleted_at),
        ),
      )
      .orderBy(desc(installment_schema.number))
      .limit(1);

    return row ?? null;
  },

  update_installment: async (
    id: number,
    data: Partial<typeof installment_schema.$inferInsert>,
    executor: db_executor = db,
  ) => {
    await executor
      .update(installment_schema)
      .set(data)
      .where(eq(installment_schema.id, id));
  },

  soft_delete: async (id: number, reason: string) => {
    await db
      .update(loan_schema)
      .set({ deleted_at: new Date(), deletion_reason: reason })
      .where(eq(loan_schema.id, id));
  },
};
