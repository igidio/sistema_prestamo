import { getTableName, is, sql } from "drizzle-orm"
import { getTableConfig, PgTable } from "drizzle-orm/pg-core"
import { envs } from "~/config/envs"
import db, { client } from "."
import * as schema from "./schema"
import { dev_seeders } from "./seeders/dev"
import { prod_seeders } from "./seeders/prod"
import type { Seeder } from "./types"

const is_production = envs.bun_env === "production"

const seed_table = async (seeder: Seeder, ignore_conflicts = false) => {
  const query = db.insert(seeder.type).values(seeder.data)

  await (ignore_conflicts ? query.onConflictDoNothing() : query)

  console.log(`Tabla sembrada: ${getTableName(seeder.type)}`)
}

const list_tables = () =>
  Object.values(schema).filter((value) => is(value, PgTable)) as PgTable[]

const reset_database = async () => {
  const tables = list_tables().map((table) => {
    const config = getTableConfig(table)

    return `"${config.schema ?? "public"}"."${config.name}"`
  })

  await db.execute(sql.raw(`truncate ${tables.join(", ")} restart identity cascade;`))
}

const reset_sequences = async () => {
  for (const table of list_tables()) {
    const config = getTableConfig(table)
    const schema_name = config.schema ?? "public"
    const qualified_name = `"${schema_name}"."${config.name}"`

    await db.execute(sql.raw(`
      select setval(
        pg_get_serial_sequence('${schema_name}.${config.name}', 'id'),
        coalesce((select max(id) from ${qualified_name}), 0) + 1,
        false
      );
    `))
  }
}

try {
  if (is_production) {
    for (const seeder of prod_seeders) await seed_table(seeder, true)

    await reset_sequences()

    console.log("Catálogos de producción sembrados.")
  } else {
    await reset_database()

    for (const seeder of prod_seeders) await seed_table(seeder)
    for (const seeder of dev_seeders) await seed_table(seeder)

    await reset_sequences()

    console.log("Base de datos de desarrollo sembrada.")
  }
} finally {
  await client.end()
}
