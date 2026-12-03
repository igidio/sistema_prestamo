import { defineConfig } from "drizzle-kit"

const database_url =
  process.env.DATABASE_URL ?? "postgres://prestamo:prestamo@localhost:5432/prestamo"

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: database_url
  },
  strict: true,
  verbose: true
})
