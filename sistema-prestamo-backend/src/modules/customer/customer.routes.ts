import { Elysia } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import {
  CustomerCreateSchema,
  CustomerIdSchema,
  CustomerListQuerySchema,
  CustomerUpdateSchema,
  ReferenceCreateSchema,
  ReferenceParamsSchema,
  ReferenceUpdateSchema
} from "./customer.dto"
import { customer_service } from "./customer.service"

export const customer_routes = new Elysia({ prefix: "/api/customer" })
  .use(plugin_auth)
  .get("/", async ({ query }) => await customer_service.list(query), {
    auth: true,
    query: CustomerListQuerySchema
  })
  .get(
    "/:id/history",
    async ({ params }) => await customer_service.history(params.id),
    {
      auth: true,
      params: CustomerIdSchema
    }
  )
  .get(
    "/:id",
    async ({ params }) => await customer_service.get(params.id),
    {
      auth: true,
      params: CustomerIdSchema
    }
  )
  .post("/", async ({ body }) => await customer_service.create(body), {
    auth: true,
    role: ["admin", "advisor"],
    body: CustomerCreateSchema
  })
  .patch(
    "/:id",
    async ({ params, body, user }) =>
      await customer_service.update(params.id, body, user),
    {
      auth: true,
      role: ["admin", "advisor"],
      params: CustomerIdSchema,
      body: CustomerUpdateSchema
    }
  )
  .patch(
    "/:id/deactivate",
    async ({ params }) => await customer_service.toggle(params.id),
    {
      auth: true,
      role: ["admin"],
      params: CustomerIdSchema
    }
  )
  .delete(
    "/:id",
    async ({ params }) => await customer_service.remove(params.id),
    {
      auth: true,
      role: ["admin"],
      params: CustomerIdSchema
    }
  )
  .post(
    "/:id/reference",
    async ({ params, body }) =>
      await customer_service.add_reference(params.id, body),
    {
      auth: true,
      role: ["admin", "advisor"],
      params: CustomerIdSchema,
      body: ReferenceCreateSchema
    }
  )
  .patch(
    "/:id/reference/:ref_id",
    async ({ params, body }) =>
      await customer_service.update_reference(
        params.id,
        params.ref_id,
        body
      ),
    {
      auth: true,
      role: ["admin", "advisor"],
      params: ReferenceParamsSchema,
      body: ReferenceUpdateSchema
    }
  )
