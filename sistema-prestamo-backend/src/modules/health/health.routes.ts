import { Elysia } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import { health_service } from "./health.service"

export const health_routes = new Elysia({
  prefix: "/health"
})
  .use(plugin_auth)
  .get("/", async () => await health_service.check(), {
    auth: false
  })
