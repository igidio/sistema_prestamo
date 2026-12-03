import { Elysia } from "elysia";
import { plugin_auth } from "~/plugins/auth";
import {
  PaymentCreateSchema,
  PaymentIdSchema,
  PaymentListQuerySchema,
  PaymentReasonSchema,
  PaymentWaiverSchema,
} from "./payment.dto";
import { payment_service } from "./payment.service";

export const payment_routes = new Elysia({ prefix: "/api/payment" })
  .use(plugin_auth)
  .get("/", async ({ query }) => await payment_service.list(query), {
    auth: true,
    query: PaymentListQuerySchema,
  })
  .get("/:id", async ({ params }) => await payment_service.get(params.id), {
    auth: true,
    params: PaymentIdSchema,
  })
  .post(
    "/",
    async ({ body, user }) => await payment_service.create(body, user),
    {
      auth: true,
      role: ["admin", "cashier"],
      body: PaymentCreateSchema,
    },
  )
  .post(
    "/waiver",
    async ({ body, user }) => await payment_service.waiver(body, user),
    {
      auth: true,
      role: ["admin"],
      body: PaymentWaiverSchema,
    },
  )
  .delete(
    "/:id",
    async ({ params, body }) =>
      await payment_service.cancel(params.id, body.reason),
    {
      auth: true,
      role: ["admin"],
      params: PaymentIdSchema,
      body: PaymentReasonSchema,
    },
  );
