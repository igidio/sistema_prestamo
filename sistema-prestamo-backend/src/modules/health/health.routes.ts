import { Elysia } from "elysia"
import { health_service } from "./health.service"

export const health_routes = new Elysia({
  prefix: "/health"
}).get("/", async () => await health_service.check())
