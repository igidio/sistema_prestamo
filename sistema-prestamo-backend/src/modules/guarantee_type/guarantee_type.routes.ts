import { Elysia } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import {
  GuaranteeTypeCreateSchema,
  GuaranteeTypeIdSchema,
  GuaranteeTypeListQuerySchema,
  GuaranteeTypeUpdateSchema,
  RateCreateSchema,
  RateParamsSchema,
  RateUpdateSchema
} from "./guarantee_type.dto"
import { guarantee_type_service } from "./guarantee_type.service"

export const guarantee_type_routes = new Elysia({
  prefix: "/api/guarantee-type"
})
  .use(plugin_auth)
  .get(
    "/",
    async ({ query }) => await guarantee_type_service.list(query.active),
    {
      auth: true,
      query: GuaranteeTypeListQuerySchema
    }
  )
  .get(
    "/:id",
    async ({ params }) => await guarantee_type_service.get(params.id),
    {
      auth: true,
      params: GuaranteeTypeIdSchema
    }
  )
  .post(
    "/",
    async ({ body }) => await guarantee_type_service.create(body),
    {
      auth: true,
      role: ["admin"],
      body: GuaranteeTypeCreateSchema
    }
  )
  .patch(
    "/:id",
    async ({ params, body }) =>
      await guarantee_type_service.update(params.id, body),
    {
      auth: true,
      role: ["admin"],
      params: GuaranteeTypeIdSchema,
      body: GuaranteeTypeUpdateSchema
    }
  )
  .patch(
    "/:id/deactivate",
    async ({ params }) => await guarantee_type_service.toggle(params.id),
    {
      auth: true,
      role: ["admin"],
      params: GuaranteeTypeIdSchema
    }
  )
  .delete(
    "/:id",
    async ({ params }) => await guarantee_type_service.remove(params.id),
    {
      auth: true,
      role: ["admin"],
      params: GuaranteeTypeIdSchema
    }
  )
  .post(
    "/:id/rate",
    async ({ params, body }) =>
      await guarantee_type_service.create_rate(params.id, body),
    {
      auth: true,
      role: ["admin"],
      params: GuaranteeTypeIdSchema,
      body: RateCreateSchema
    }
  )
  .patch(
    "/:id/rate/:rate_id",
    async ({ params, body }) =>
      await guarantee_type_service.update_rate(
        params.id,
        params.rate_id,
        body
      ),
    {
      auth: true,
      role: ["admin"],
      params: RateParamsSchema,
      body: RateUpdateSchema
    }
  )
  .delete(
    "/:id/rate/:rate_id",
    async ({ params }) =>
      await guarantee_type_service.remove_rate(params.id, params.rate_id),
    {
      auth: true,
      role: ["admin"],
      params: RateParamsSchema
    }
  )
