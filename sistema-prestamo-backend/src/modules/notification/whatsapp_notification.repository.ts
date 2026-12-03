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
import { guarantee_type_schema } from "../guarantee_type/guarantee_type.schema";
import { loan_schema } from "../loan/loan.schema";
import { payment_schema } from "../payment/payment.schema";
import { profile_schema } from "../profile/profile.schema";
import { whatsapp_notification_schema } from "./whatsapp_notification.schema";

const list_columns = {
  id: whatsapp_notification_schema.id,
  customer_id: whatsapp_notification_schema.customer_id,
  customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
  customer_ci: profile_schema.ci,
  loan_id: whatsapp_notification_schema.loan_id,
  payment_id: whatsapp_notification_schema.payment_id,
  event: whatsapp_notification_schema.event,
  mode: whatsapp_notification_schema.mode,
  recipient_phone: whatsapp_notification_schema.recipient_phone,
  status: whatsapp_notification_schema.status,
  scheduled_for: whatsapp_notification_schema.scheduled_for,
  sent_at: whatsapp_notification_schema.sent_at,
  error_message: whatsapp_notification_schema.error_message,
  created_at: whatsapp_notification_schema.created_at,
};

const base_query = () =>
  db
    .select(list_columns)
    .from(whatsapp_notification_schema)
    .innerJoin(
      customer_schema,
      eq(customer_schema.id, whatsapp_notification_schema.customer_id),
    )
    .innerJoin(
      profile_schema,
      eq(profile_schema.id, customer_schema.profile_id),
    );

const context_columns = {
  customer_id: customer_schema.id,
  customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
  phone: profile_schema.phone,
  loan_id: loan_schema.id,
  amount: loan_schema.amount,
  monthly_rate: loan_schema.monthly_rate,
  term_months: loan_schema.term_months,
  due_date: loan_schema.due_date,
  loan_status: loan_schema.status,
  balance: v_loan_balance.balance,
  late_fee_due: v_loan_balance.late_fee_due,
  days_overdue: v_loan_balance.days_overdue,
  auction_after_days: guarantee_type_schema.auction_after_days,
};

const context_query = () =>
  db
    .select(context_columns)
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

export const whatsapp_notification_repository = {
  list: async (filters: {
    q?: string;
    event?: string;
    status?: string;
    from?: string;
    to?: string;
    limit: number;
    offset: number;
  }) => {
    const conditions = [isNull(whatsapp_notification_schema.deleted_at)];

    if (filters.q) {
      const term = `%${filters.q}%`;
      const search = or(
        ilike(profile_schema.first_name, term),
        ilike(profile_schema.last_name, term),
        ilike(profile_schema.ci, term),
        ilike(whatsapp_notification_schema.recipient_phone, term),
      );

      if (search) conditions.push(search);
    }

    if (filters.event) {
      conditions.push(
        eq(whatsapp_notification_schema.event, filters.event as never),
      );
    }

    if (filters.status) {
      conditions.push(
        eq(whatsapp_notification_schema.status, filters.status as never),
      );
    }

    if (filters.from) {
      conditions.push(
        gte(
          whatsapp_notification_schema.created_at,
          new Date(`${filters.from}T00:00:00`),
        ),
      );
    }

    if (filters.to) {
      conditions.push(
        lte(
          whatsapp_notification_schema.created_at,
          new Date(`${filters.to}T23:59:59.999`),
        ),
      );
    }

    const where = and(...conditions);

    const data = await base_query()
      .where(where)
      .orderBy(desc(whatsapp_notification_schema.created_at))
      .limit(filters.limit)
      .offset(filters.offset);

    const [total] = await db
      .select({ total: count() })
      .from(whatsapp_notification_schema)
      .innerJoin(
        customer_schema,
        eq(customer_schema.id, whatsapp_notification_schema.customer_id),
      )
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, customer_schema.profile_id),
      )
      .where(where);

    return { data, total: total?.total ?? 0 };
  },

  find: async (id: number) => {
    const [row] = await db
      .select()
      .from(whatsapp_notification_schema)
      .where(
        and(
          eq(whatsapp_notification_schema.id, id),
          isNull(whatsapp_notification_schema.deleted_at),
        ),
      )
      .limit(1);

    if (!row) return null;

    const [customer] = await db
      .select({
        customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
        customer_ci: profile_schema.ci,
      })
      .from(customer_schema)
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, customer_schema.profile_id),
      )
      .where(eq(customer_schema.id, row.customer_id))
      .limit(1);

    return { ...row, ...customer };
  },

  find_context: async (loan_id: number) => {
    const [row] = await context_query()
      .where(and(eq(loan_schema.id, loan_id), isNull(loan_schema.deleted_at)))
      .limit(1);

    return row ?? null;
  },

  find_payment_context: async (payment_id: number) => {
    const [payment] = await db
      .select({
        id: payment_schema.id,
        loan_id: payment_schema.loan_id,
        amount: payment_schema.amount,
        paid_at: payment_schema.paid_at,
        deleted_at: payment_schema.deleted_at,
      })
      .from(payment_schema)
      .where(
        and(
          eq(payment_schema.id, payment_id),
          isNull(payment_schema.deleted_at),
        ),
      )
      .limit(1);

    if (!payment) return null;

    const context = await whatsapp_notification_repository.find_context(
      payment.loan_id,
    );

    if (!context) return null;

    return {
      ...context,
      payment_id: payment.id,
      amount_paid: Number(payment.amount),
      paid_at: payment.paid_at.toISOString(),
    };
  },

  find_active_contexts: async () => {
    return await context_query()
      .where(
        and(eq(loan_schema.status, "active"), isNull(loan_schema.deleted_at)),
      )
      .orderBy(loan_schema.id);
  },

  has_event: async (loan_id: number, event: string) => {
    const [row] = await db
      .select({ total: count() })
      .from(whatsapp_notification_schema)
      .where(
        and(
          eq(whatsapp_notification_schema.loan_id, loan_id),
          eq(whatsapp_notification_schema.event, event as never),
          isNull(whatsapp_notification_schema.deleted_at),
        ),
      );

    return (row?.total ?? 0) > 0;
  },

  create: async (
    data: typeof whatsapp_notification_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    const [row] = await executor
      .insert(whatsapp_notification_schema)
      .values(data)
      .returning({ id: whatsapp_notification_schema.id });

    return row;
  },

  update_delivery: async (
    id: number,
    data: {
      status: "pending" | "sent" | "failed" | "cancelled";
      sent_at: Date | null;
      error_message: string | null;
    },
  ) => {
    await db
      .update(whatsapp_notification_schema)
      .set(data)
      .where(eq(whatsapp_notification_schema.id, id));
  },
};
