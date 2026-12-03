import type { InferInsertModel } from "drizzle-orm"
import type { AnyPgTable } from "drizzle-orm/pg-core"
import type db from "."

export type db_executor = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0]

export type Seeder<T extends AnyPgTable = AnyPgTable> = {
  type: T
  data: InferInsertModel<T>[]
}
