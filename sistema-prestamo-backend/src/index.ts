import { Elysia } from "elysia"
import { envs } from "./config/envs"
import { auth_routes } from "./modules/auth/auth.routes"
import { health_routes } from "./modules/health/health.routes"
import { plugin_error } from "./plugins/error"

const app = new Elysia()
  .use(plugin_error)
  .use(health_routes)
  .use(auth_routes)
  .listen(envs.port)

console.log(`API en http://${app.server?.hostname}:${app.server?.port}`)
