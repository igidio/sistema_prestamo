import { DrizzleError, DrizzleQueryError } from "drizzle-orm"
import { Elysia, ValidationError } from "elysia"
import { ServerError } from "../classes/server_error"
import { error_messages } from "../data/error_messages"

export const plugin_error = new Elysia()
  .onError(({ code, error, set }) => {
    if (error instanceof ServerError) {
      set.status = error.status

      return {
        message: error.message,
        type: "server_error",
        status: error.status,
        ...(error.code && { code: error.code })
      }
    }

    if (error instanceof ValidationError) {
      set.status = error.status ?? 422

      return {
        message: error_messages.validation,
        type: "validation_error",
        status: set.status
      }
    }

    if (error instanceof DrizzleQueryError) {
      const pg_code = (error.cause as { code?: string } | undefined)?.code
      const message =
        pg_code === "ECONNREFUSED" || pg_code === "57P01"
          ? error_messages.database_unreachable
          : error.message

      set.status = 500

      return {
        message,
        type: "database_query_error",
        status: set.status
      }
    }

    if (error instanceof DrizzleError) {
      set.status = 500

      return {
        message: error_messages.database_error,
        type: "database_error",
        status: set.status
      }
    }

    if (code === "NOT_FOUND") {
      set.status = 404

      return {
        message: error_messages.not_found,
        type: "not_found_error",
        status: set.status
      }
    }

    set.status = 500

    return {
      message: error instanceof Error ? error.message : error_messages.internal_error,
      type: "server_error",
      status: set.status
    }
  })
  .as("global")
