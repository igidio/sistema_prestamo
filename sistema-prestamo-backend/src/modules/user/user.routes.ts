import { Elysia } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import {
  UserIdSchema,
  UserListQuerySchema,
  UserUpdateSchema
} from "./user.dto"
import { user_service } from "./user.service"

export const user_routes = new Elysia({ prefix: "/api/user" })
  .use(plugin_auth)
  .get("/", async ({ query }) => await user_service.list(query), {
    auth: true,
    role: ["admin"],
    query: UserListQuerySchema
  })
  .patch(
    "/:id",
    async ({ params, body, user }) =>
      await user_service.update(params.id, body, user),
    {
      auth: true,
      role: ["admin"],
      params: UserIdSchema,
      body: UserUpdateSchema
    }
  )
  .patch(
    "/:id/deactivate",
    async ({ params, user }) => await user_service.toggle(params.id, user),
    {
      auth: true,
      role: ["admin"],
      params: UserIdSchema
    }
  )
  .delete(
    "/:id",
    async ({ params, user }) => await user_service.remove(params.id, user),
    {
      auth: true,
      role: ["admin"],
      params: UserIdSchema
    }
  )
