import { and, count, desc, eq, gte, isNull, lte, sql } from "drizzle-orm";
import db from "~/database";
import { collateral_schema } from "../collateral/collateral.schema";
import { customer_schema, v_loan_balance } from "../customer/customer.schema";
import { guarantee_type_schema } from "../guarantee_type/guarantee_type.schema";
import { loan_schema } from "../loan/loan.schema";
import { payment_schema } from "../payment/payment.schema";
import { payment_allocation_schema } from "../payment/payment_allocation.schema";
import { profile_schema } from "../profile/profile.schema";

const month_start = () => {
  const now = new Date();

  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
};

export const dashboard_repository = {
  indicators: async () => {
    const [capital] = await db
      .select({ value: sql<string>`coalesce(sum(${loan_schema.amount}), 0)` })
      .from(loan_schema)
      .where(
        and(eq(loan_schema.status, "active"), isNull(loan_schema.deleted_at)),
      );

    const [interest] = await db
      .select({
        value: sql<string>`coalesce(sum(${payment_allocation_schema.interest}), 0)`,
      })
      .from(payment_allocation_schema)
      .innerJoin(
        payment_schema,
        eq(payment_schema.id, payment_allocation_schema.payment_id),
      )
      .where(
        and(
          isNull(payment_allocation_schema.deleted_at),
          isNull(payment_schema.deleted_at),
          isNull(payment_schema.deactivated_at),
        ),
      );

    const [overdue] = await db
      .select({ value: count() })
      .from(v_loan_balance)
      .where(
        and(
          eq(v_loan_balance.is_overdue, true),
          sql`${v_loan_balance.balance} > 0.005`,
        ),
      );

    const [custody] = await db
      .select({ value: count() })
      .from(collateral_schema)
      .where(
        and(
          eq(collateral_schema.custody_status, "in_custody"),
          isNull(collateral_schema.deleted_at),
        ),
      );

    const [late] = await db
      .select({
        value: sql<string>`coalesce(sum(${v_loan_balance.late_fee_due}), 0)`,
      })
      .from(v_loan_balance)
      .where(sql`${v_loan_balance.balance} > 0.005`);

    const [collected] = await db
      .select({
        value: sql<string>`coalesce(sum(${payment_schema.amount}), 0)`,
      })
      .from(payment_schema)
      .where(
        and(
          isNull(payment_schema.deleted_at),
          isNull(payment_schema.deactivated_at),
          gte(payment_schema.paid_at, month_start()),
        ),
      );

    const recent = await db
      .select({
        loan_id: loan_schema.id,
        customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
        customer_ci: profile_schema.ci,
        due_date: loan_schema.due_date,
        days_overdue: v_loan_balance.days_overdue,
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
      .where(
        and(
          isNull(loan_schema.deleted_at),
          eq(v_loan_balance.is_overdue, true),
          sql`${v_loan_balance.balance} > 0.005`,
        ),
      )
      .orderBy(desc(v_loan_balance.days_overdue))
      .limit(5);

    return {
      capital_prestado: Number(capital?.value ?? 0),
      intereses_cobrados: Number(interest?.value ?? 0),
      prestamos_en_mora: Number(overdue?.value ?? 0),
      garantias_en_custodia: Number(custody?.value ?? 0),
      mora_acumulada: Number(late?.value ?? 0),
      cobros_del_mes: Number(collected?.value ?? 0),
      prestamos_vencidos_recientes: recent.map((row) => ({
        ...row,
        balance: Number(row.balance),
        late_fee_due: Number(row.late_fee_due),
      })),
    };
  },
};

export const report_repository = {
  overdue_portfolio: async (filters: { from?: string; to?: string }) => {
    const conditions = [
      isNull(loan_schema.deleted_at),
      eq(v_loan_balance.is_overdue, true),
      sql`${v_loan_balance.balance} > 0.005`,
    ];

    if (filters.from) conditions.push(gte(loan_schema.due_date, filters.from));
    if (filters.to) conditions.push(lte(loan_schema.due_date, filters.to));

    return await db
      .select({
        loan_id: loan_schema.id,
        customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
        customer_ci: profile_schema.ci,
        due_date: loan_schema.due_date,
        days_overdue: v_loan_balance.days_overdue,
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
      .where(and(...conditions))
      .orderBy(desc(v_loan_balance.days_overdue));
  },

  collections: async (filters: { from: string; to: string }) => {
    return await db
      .select({
        id: payment_schema.id,
        customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
        customer_ci: profile_schema.ci,
        amount: payment_schema.amount,
        method: payment_schema.method,
        kind: payment_schema.kind,
        paid_at: payment_schema.paid_at,
        loan_id: payment_schema.loan_id,
      })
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
      .where(
        and(
          isNull(payment_schema.deleted_at),
          isNull(payment_schema.deactivated_at),
          gte(payment_schema.paid_at, new Date(`${filters.from}T00:00:00`)),
          lte(payment_schema.paid_at, new Date(`${filters.to}T23:59:59.999`)),
        ),
      )
      .orderBy(desc(payment_schema.paid_at));
  },

  collateral_custody: async (filters: { status?: string }) => {
    const statuses =
      filters.status === "in_custody" || filters.status === "in_auction"
        ? [filters.status]
        : ["in_custody", "in_auction"];

    return await db
      .select({
        id: collateral_schema.id,
        description: collateral_schema.description,
        customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
        customer_ci: profile_schema.ci,
        guarantee_type_name: guarantee_type_schema.name,
        appraised_value: collateral_schema.appraised_value,
        location: collateral_schema.location,
        custody_status: collateral_schema.custody_status,
        received_at: collateral_schema.received_at,
        loan_id: collateral_schema.loan_id,
      })
      .from(collateral_schema)
      .innerJoin(loan_schema, eq(loan_schema.id, collateral_schema.loan_id))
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
        eq(guarantee_type_schema.id, collateral_schema.guarantee_type_id),
      )
      .where(
        and(
          isNull(collateral_schema.deleted_at),
          sql`${collateral_schema.custody_status} in (${sql.join(
            statuses.map((status) => sql`${status}`),
            sql`, `,
          )})`,
        ),
      )
      .orderBy(desc(collateral_schema.received_at));
  },
};
