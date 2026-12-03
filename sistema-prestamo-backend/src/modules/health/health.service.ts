import { sql } from "drizzle-orm"
import db from "~/database"

export const health_service = {
  check: async () => {
    await db.execute(sql`select 1`)

    return {
      status: "ok",
      database: "ok"
    }
  }
}
