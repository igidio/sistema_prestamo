import { describe, expect, it } from "bun:test"
import { is } from "drizzle-orm"
import { PgTable } from "drizzle-orm/pg-core"
import * as schema from "./schema"

const tables = Object.values(schema).filter((value) => is(value, PgTable))

describe("esquema", () => {
  it("exporta las 16 tablas del DBML", () => {
    expect(tables.length).toBe(16)
  })
})
