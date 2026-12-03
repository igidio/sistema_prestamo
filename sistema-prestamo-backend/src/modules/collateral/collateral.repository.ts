import {
  and,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import db from "~/database";
import type { db_executor } from "~/database/types";
import { customer_schema, v_loan_balance } from "../customer/customer.schema";
import { guarantee_type_schema } from "../guarantee_type/guarantee_type.schema";
import { loan_schema } from "../loan/loan.schema";
import { loan_status_history_schema } from "../loan/loan_status_history.schema";
import { profile_schema } from "../profile/profile.schema";
import { collateral_schema } from "./collateral.schema";
import { collateral_photo_schema } from "./collateral_photo.schema";
import { serial_schema } from "./serial.schema";

const list_columns = {
  id: collateral_schema.id,
  loan_id: collateral_schema.loan_id,
  customer_name: sql<string>`${profile_schema.first_name} || ' ' || ${profile_schema.last_name}`,
  customer_ci: profile_schema.ci,
  guarantee_type_id: collateral_schema.guarantee_type_id,
  guarantee_type_name: guarantee_type_schema.name,
  description: collateral_schema.description,
  brand: collateral_schema.brand,
  model: collateral_schema.model,
  appraised_value: collateral_schema.appraised_value,
  location: collateral_schema.location,
  custody_status: collateral_schema.custody_status,
  received_at: collateral_schema.received_at,
  returned_at: collateral_schema.returned_at,
  auction_at: collateral_schema.auction_at,
  condition_notes: collateral_schema.condition_notes,
  loan_status: loan_schema.status,
  balance: v_loan_balance.balance,
  days_overdue: v_loan_balance.days_overdue,
  auction_after_days: guarantee_type_schema.auction_after_days,
  serial_kind: serial_schema.kind,
  serial_value: serial_schema.value,
  serial_detail: serial_schema.detail,
};

const base_query = () =>
  db
    .select(list_columns)
    .from(collateral_schema)
    .innerJoin(loan_schema, eq(loan_schema.id, collateral_schema.loan_id))
    .innerJoin(customer_schema, eq(customer_schema.id, loan_schema.customer_id))
    .innerJoin(
      profile_schema,
      eq(profile_schema.id, customer_schema.profile_id),
    )
    .innerJoin(
      guarantee_type_schema,
      eq(guarantee_type_schema.id, collateral_schema.guarantee_type_id),
    )
    .innerJoin(v_loan_balance, eq(v_loan_balance.loan_id, loan_schema.id))
    .leftJoin(
      serial_schema,
      eq(serial_schema.collateral_id, collateral_schema.id),
    );

export const collateral_repository = {
  list: async (filters: {
    q?: string;
    custody_status?: string;
    guarantee_type_id?: number;
    loan_id?: number;
    limit: number;
    offset: number;
  }) => {
    const conditions = [isNull(collateral_schema.deleted_at)];

    if (filters.q) {
      const term = `%${filters.q}%`;
      const search = or(
        ilike(collateral_schema.description, term),
        ilike(collateral_schema.brand, term),
        ilike(collateral_schema.model, term),
        ilike(profile_schema.first_name, term),
        ilike(profile_schema.last_name, term),
        ilike(profile_schema.ci, term),
      );

      if (search) conditions.push(search);
    }

    if (filters.custody_status) {
      conditions.push(
        eq(
          collateral_schema.custody_status,
          filters.custody_status as
            "in_custody" | "returned" | "in_auction" | "auctioned",
        ),
      );
    }

    if (filters.guarantee_type_id) {
      conditions.push(
        eq(collateral_schema.guarantee_type_id, filters.guarantee_type_id),
      );
    }

    if (filters.loan_id) {
      conditions.push(eq(collateral_schema.loan_id, filters.loan_id));
    }

    const where = and(...conditions);

    const data = await base_query()
      .where(where)
      .orderBy(desc(collateral_schema.created_at), desc(collateral_schema.id))
      .limit(filters.limit)
      .offset(filters.offset);

    const [total] = await db
      .select({ total: count() })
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
      .where(where);

    return { data, total: total?.total ?? 0 };
  },

  find: async (id: number) => {
    const [row] = await base_query()
      .where(
        and(eq(collateral_schema.id, id), isNull(collateral_schema.deleted_at)),
      )
      .limit(1);

    return row ?? null;
  },

  find_photos: async (ids: number[]) => {
    if (ids.length === 0) return [];

    return await db
      .select({
        id: collateral_photo_schema.id,
        collateral_id: collateral_photo_schema.collateral_id,
        path: collateral_photo_schema.path,
        caption: collateral_photo_schema.caption,
        sort_order: collateral_photo_schema.sort_order,
      })
      .from(collateral_photo_schema)
      .where(
        and(
          inArray(collateral_photo_schema.collateral_id, ids),
          isNull(collateral_photo_schema.deleted_at),
        ),
      )
      .orderBy(collateral_photo_schema.sort_order, collateral_photo_schema.id);
  },

  find_photo: async (id: number, collateral_id: number) => {
    const [row] = await db
      .select()
      .from(collateral_photo_schema)
      .where(
        and(
          eq(collateral_photo_schema.id, id),
          eq(collateral_photo_schema.collateral_id, collateral_id),
          isNull(collateral_photo_schema.deleted_at),
        ),
      )
      .limit(1);

    return row ?? null;
  },

  find_loan: async (loan_id: number) => {
    const [row] = await db
      .select({
        id: loan_schema.id,
        status: loan_schema.status,
        deactivated_at: loan_schema.deactivated_at,
        balance: v_loan_balance.balance,
        days_overdue: v_loan_balance.days_overdue,
      })
      .from(loan_schema)
      .innerJoin(v_loan_balance, eq(v_loan_balance.loan_id, loan_schema.id))
      .where(and(eq(loan_schema.id, loan_id), isNull(loan_schema.deleted_at)))
      .limit(1);

    return row ?? null;
  },

  find_type: async (id: number) => {
    const [row] = await db
      .select({
        id: guarantee_type_schema.id,
        auction_after_days: guarantee_type_schema.auction_after_days,
        deactivated_at: guarantee_type_schema.deactivated_at,
      })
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

  find_due: async () => {
    return await db
      .select({
        id: collateral_schema.id,
        loan_id: collateral_schema.loan_id,
        auction_after_days: guarantee_type_schema.auction_after_days,
        days_overdue: v_loan_balance.days_overdue,
        balance: v_loan_balance.balance,
      })
      .from(collateral_schema)
      .innerJoin(loan_schema, eq(loan_schema.id, collateral_schema.loan_id))
      .innerJoin(
        guarantee_type_schema,
        eq(guarantee_type_schema.id, collateral_schema.guarantee_type_id),
      )
      .innerJoin(v_loan_balance, eq(v_loan_balance.loan_id, loan_schema.id))
      .where(
        and(
          isNull(collateral_schema.deleted_at),
          eq(collateral_schema.custody_status, "in_custody"),
          eq(loan_schema.status, "active"),
          isNull(loan_schema.deleted_at),
          gt(v_loan_balance.balance, "0"),
          gte(
            v_loan_balance.days_overdue,
            guarantee_type_schema.auction_after_days,
          ),
        ),
      );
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

  update: async (
    id: number,
    data: Partial<typeof collateral_schema.$inferInsert>,
    executor: db_executor = db,
  ) => {
    await executor
      .update(collateral_schema)
      .set(data)
      .where(eq(collateral_schema.id, id));
  },

  soft_delete_photo: async (id: number) => {
    await db
      .update(collateral_photo_schema)
      .set({ deleted_at: new Date() })
      .where(eq(collateral_photo_schema.id, id));
  },

  update_loan_status: async (
    loan_id: number,
    status: "active" | "paid" | "guarantee_executed",
    executor: db_executor = db,
  ) => {
    await executor
      .update(loan_schema)
      .set({ status })
      .where(eq(loan_schema.id, loan_id));
  },

  create_history: async (
    data: typeof loan_status_history_schema.$inferInsert,
    executor: db_executor = db,
  ) => {
    await executor.insert(loan_status_history_schema).values(data);
  },
};
