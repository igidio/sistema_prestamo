import { readFileSync } from "node:fs"
import { join } from "node:path"
import { sql } from "drizzle-orm"
import db, { client } from "."

try {
  const views = readFileSync(join(import.meta.dir, "views.sql"), "utf8")

  await db.execute(sql.raw(views))

  console.log("Vistas aplicadas.")
} finally {
  await client.end()
}
