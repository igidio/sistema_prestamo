import { ServerError } from "~/classes/server_error";
import { envs } from "~/config/envs";
import { error_messages } from "~/data/error_messages";
import { whatsapp } from "~/integrations/whatsapp";
import type { session_user } from "../auth/auth.repository";
import type {
  NotificationCreate,
  NotificationListQuery,
} from "./whatsapp_notification.dto";
import { whatsapp_notification_repository } from "./whatsapp_notification.repository";
import {
  due_reminder_body,
  loan_granted_body,
  overdue_notice_body,
  payment_registered_body,
  type notification_loan_data,
} from "./templates";

type context = {
  customer_id: number;
  customer_name: string;
  phone: string;
  loan_id: number;
  amount: string;
  monthly_rate: string;
  term_months: number;
  due_date: string;
  loan_status: string;
  balance: string | null;
  late_fee_due: string | null;
  days_overdue: number | null;
  auction_after_days: number;
};

const today = () => new Date().toISOString().slice(0, 10);

const add_days = (value: string, days: number) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

const as_data = (row: context): notification_loan_data => ({
  customer_name: row.customer_name,
  loan_id: row.loan_id,
  amount: Number(row.amount),
  monthly_rate: Number(row.monthly_rate),
  term_months: row.term_months,
  due_date: row.due_date,
  balance: Number(row.balance ?? 0),
  late_fee_due: Number(row.late_fee_due ?? 0),
  days_overdue: Number(row.days_overdue ?? 0),
  auction_after_days: Number(row.auction_after_days),
});

const get_notification = async (id: number) => {
  const row = await whatsapp_notification_repository.find(id);

  if (!row) throw new ServerError(error_messages.notification_not_found, 404);

  return {
    ...row,
    link: whatsapp.build_link({
      phone: row.recipient_phone,
      body: row.message_body,
    }),
  };
};

const deliver = async (notification_id: number) => {
  const row = await whatsapp_notification_repository.find(notification_id);

  if (!row) return null;

  if (whatsapp.channel === "wa_me") {
    return await get_notification(notification_id);
  }

  try {
    await whatsapp.send({
      phone: row.recipient_phone,
      body: row.message_body,
    });

    await whatsapp_notification_repository.update_delivery(notification_id, {
      status: "sent",
      sent_at: new Date(),
      error_message: null,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : error_messages.whatsapp_send_failed;

    await whatsapp_notification_repository.update_delivery(notification_id, {
      status: "failed",
      sent_at: null,
      error_message: message.slice(0, 200),
    });
  }

  return await get_notification(notification_id);
};

const create_notification = async (config: {
  event:
    "loan_granted" | "payment_registered" | "due_reminder" | "overdue_notice";
  context: context;
  body: string;
  payment_id?: number;
  scheduled_for?: Date;
  actor: session_user | null;
}) => {
  if (!config.context.phone) {
    throw new ServerError(error_messages.notification_no_phone, 409);
  }

  const created = await whatsapp_notification_repository.create({
    customer_id: config.context.customer_id,
    loan_id: config.context.loan_id,
    payment_id: config.payment_id ?? null,
    event: config.event,
    mode: whatsapp.channel,
    recipient_phone: config.context.phone,
    message_body: config.body,
    status: "pending",
    scheduled_for: config.scheduled_for ?? null,
    created_by_id: config.actor?.id ?? null,
  });

  if (!created) throw new ServerError(error_messages.internal_error, 500);

  return await deliver(created.id);
};

export const whatsapp_notification_service = {
  list: async (query: NotificationListQuery) => {
    const offset = (query.page - 1) * query.limit;
    const { data, total } = await whatsapp_notification_repository.list({
      q: query.q,
      event: query.event,
      status: query.status,
      from: query.from,
      to: query.to,
      limit: query.limit,
      offset,
    });

    return {
      data,
      count: total,
      limit: query.limit,
      offset,
      is_last_page: offset + data.length >= total,
    };
  },

  get: get_notification,

  cancel: async (id: number) => {
    const row = await whatsapp_notification_repository.find(id);

    if (!row) throw new ServerError(error_messages.notification_not_found, 404);

    if (row.status !== "pending") {
      throw new ServerError(error_messages.notification_not_pending, 409);
    }

    await whatsapp_notification_repository.update_delivery(id, {
      status: "cancelled",
      sent_at: null,
      error_message: null,
    });

    return await get_notification(id);
  },

  resend: async (id: number, actor: session_user) => {
    const row = await whatsapp_notification_repository.find(id);

    if (!row) throw new ServerError(error_messages.notification_not_found, 404);

    const created = await whatsapp_notification_repository.create({
      customer_id: row.customer_id,
      loan_id: row.loan_id,
      payment_id: row.payment_id,
      event: row.event,
      mode: whatsapp.channel,
      recipient_phone: row.recipient_phone,
      message_body: row.message_body,
      status: "pending",
      scheduled_for: null,
      created_by_id: actor.id,
    });

    if (!created) throw new ServerError(error_messages.internal_error, 500);

    return await deliver(created.id);
  },

  mark_sent: async (id: number) => {
    const row = await whatsapp_notification_repository.find(id);

    if (!row) throw new ServerError(error_messages.notification_not_found, 404);

    if (row.status === "pending") {
      await whatsapp_notification_repository.update_delivery(id, {
        status: "sent",
        sent_at: new Date(),
        error_message: null,
      });
    }

    return await get_notification(id);
  },

  loan_granted: async (loan_id: number, actor: session_user) => {
    const context =
      await whatsapp_notification_repository.find_context(loan_id);

    if (!context) throw new ServerError(error_messages.not_found, 404);

    return await create_notification({
      event: "loan_granted",
      context,
      body: loan_granted_body(as_data(context)),
      actor,
    });
  },

  payment_registered: async (payment_id: number, actor: session_user) => {
    const context =
      await whatsapp_notification_repository.find_payment_context(payment_id);

    if (!context) throw new ServerError(error_messages.not_found, 404);

    return await create_notification({
      event: "payment_registered",
      context,
      body: payment_registered_body({
        ...as_data(context),
        amount_paid: context.amount_paid,
        paid_at: context.paid_at,
      }),
      payment_id,
      actor,
    });
  },

  manual: async (data: NotificationCreate, actor: session_user) => {
    if (data.event === "payment_registered") {
      if (!data.payment_id) {
        throw new ServerError(error_messages.notification_manual_invalid, 400);
      }

      return await whatsapp_notification_service.payment_registered(
        data.payment_id,
        actor,
      );
    }

    if (!data.loan_id) {
      throw new ServerError(error_messages.notification_manual_invalid, 400);
    }

    const context = await whatsapp_notification_repository.find_context(
      data.loan_id,
    );

    if (!context) throw new ServerError(error_messages.not_found, 404);

    const body =
      data.event === "due_reminder"
        ? due_reminder_body(as_data(context))
        : data.event === "overdue_notice"
          ? overdue_notice_body(as_data(context))
          : loan_granted_body(as_data(context));

    return await create_notification({
      event: data.event,
      context,
      body,
      actor,
    });
  },

  schedule: async (actor: session_user | null = null) => {
    const contexts =
      await whatsapp_notification_repository.find_active_contexts();
    const soon = add_days(today(), 3);
    let created = 0;

    for (const context of contexts) {
      const data = as_data(context);

      if (
        context.due_date === soon &&
        !(await whatsapp_notification_repository.has_event(
          context.loan_id,
          "due_reminder",
        ))
      ) {
        await create_notification({
          event: "due_reminder",
          context,
          body: due_reminder_body(data),
          scheduled_for: new Date(),
          actor,
        });
        created += 1;
      }

      const overdue_today =
        context.due_date === today() && Number(context.days_overdue ?? 0) === 0;
      const weekly =
        Number(context.days_overdue ?? 0) > 0 &&
        Number(context.days_overdue ?? 0) % 7 === 0;

      if (
        (overdue_today || weekly) &&
        !(await whatsapp_notification_repository.has_event(
          context.loan_id,
          "overdue_notice",
        ))
      ) {
        await create_notification({
          event: "overdue_notice",
          context,
          body: overdue_notice_body(data),
          scheduled_for: new Date(),
          actor,
        });
        created += 1;
      }
    }

    return created;
  },
};
