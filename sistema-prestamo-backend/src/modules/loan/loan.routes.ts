import { Elysia } from "elysia";
import { plugin_auth } from "~/plugins/auth";
import {
  LoanCreateSchema,
  LoanIdSchema,
  LoanListQuerySchema,
  LoanReasonSchema,
  LoanRenewSchema,
  LoanUpdateSchema,
} from "./loan.dto";
import { loan_service } from "./loan.service";

export const loan_routes = new Elysia({ prefix: "/api/loan" })
  .use(plugin_auth)
  .get("/", async ({ query }) => await loan_service.list(query), {
    auth: true,
    query: LoanListQuerySchema,
  })
  .get(
    "/:id/contract",
    async ({ params }) => await loan_service.contract(params.id),
    {
      auth: true,
      params: LoanIdSchema,
    },
  )
  .get(
    "/:id/balance",
    async ({ params }) => await loan_service.balance(params.id),
    {
      auth: true,
      params: LoanIdSchema,
    },
  )
  .get("/:id", async ({ params }) => await loan_service.get(params.id), {
    auth: true,
    params: LoanIdSchema,
  })
  .post("/", async ({ body, user }) => await loan_service.create(body, user), {
    auth: true,
    role: ["admin", "advisor"],
    body: LoanCreateSchema,
  })
  .post(
    "/:id/renew",
    async ({ params, body, user }) =>
      await loan_service.renew(params.id, body, user),
    {
      auth: true,
      role: ["admin", "advisor"],
      params: LoanIdSchema,
      body: LoanRenewSchema,
    },
  )
  .patch(
    "/:id",
    async ({ params, body }) => await loan_service.update(params.id, body),
    {
      auth: true,
      role: ["admin", "advisor"],
      params: LoanIdSchema,
      body: LoanUpdateSchema,
    },
  )
  .patch(
    "/:id/deactivate",
    async ({ params, body }) =>
      await loan_service.deactivate(params.id, body.reason),
    {
      auth: true,
      role: ["admin"],
      params: LoanIdSchema,
      body: LoanReasonSchema,
    },
  )
  .delete(
    "/:id",
    async ({ params, body }) =>
      await loan_service.remove(params.id, body.reason),
    {
      auth: true,
      role: ["admin"],
      params: LoanIdSchema,
      body: LoanReasonSchema,
    },
  );
