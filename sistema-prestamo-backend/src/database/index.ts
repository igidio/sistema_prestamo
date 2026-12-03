import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import { envs } from "../config/envs"
import { relations_map } from "./relations"
import * as schema from "./schema"

const client = postgres(envs.database_url, { max: 10 })

const db = drizzle(client, {
  schema: { ...schema, ...relations_map }
})

export default db
export { client }
