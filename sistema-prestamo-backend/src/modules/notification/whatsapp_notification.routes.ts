import { Elysia } from "elysia";
import { plugin_auth } from "~/plugins/auth";
import {
  NotificationCreateSchema,
  NotificationIdSchema,
  NotificationListQuerySchema,
} from "./whatsapp_notification.dto";
import { whatsapp_notification_service } from "./whatsapp_notification.service";

export const whatsapp_notification_routes = new Elysia({
  prefix: "/api/w-notification",
})
  .use(plugin_auth)
  .get(
    "/",
    async ({ query }) => await whatsapp_notification_service.list(query),
    {
      auth: true,
      query: NotificationListQuerySchema,
    },
  )
  .post(
    "/",
    async ({ body, user }) =>
      await whatsapp_notification_service.manual(body, user),
    {
      auth: true,
      role: ["admin"],
      body: NotificationCreateSchema,
    },
  )
  .post(
    "/:id/open",
    async ({ params }) =>
      await whatsapp_notification_service.mark_sent(params.id),
    {
      auth: true,
      params: NotificationIdSchema,
    },
  )
  .post(
    "/:id/cancel",
    async ({ params }) => await whatsapp_notification_service.cancel(params.id),
    {
      auth: true,
      role: ["admin"],
      params: NotificationIdSchema,
    },
  )
  .post(
    "/:id/resend",
    async ({ params, user }) =>
      await whatsapp_notification_service.resend(params.id, user),
    {
      auth: true,
      role: ["admin"],
      params: NotificationIdSchema,
    },
  )
  .get(
    "/:id",
    async ({ params }) => await whatsapp_notification_service.get(params.id),
    {
      auth: true,
      params: NotificationIdSchema,
    },
  );
