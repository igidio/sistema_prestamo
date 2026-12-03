import { bearer } from "@elysiajs/bearer"
import { Elysia } from "elysia"
import type { user_role } from "~/auth/permissions"
import { ServerError } from "~/classes/server_error"
import { error_messages } from "~/data/error_messages"
import { verify_access_token } from "~/helpers/jwt"
import type { session_user } from "~/modules/auth/auth.repository"
import { auth_service } from "~/modules/auth/auth.service"

export const plugin_auth = new Elysia({ name: "plugin_auth" })
  .use(bearer())
  .derive({ as: "scoped" }, async ({ bearer: token }) => {
    if (!token) return { user: null as session_user | null }

    const payload = await verify_access_token(token)

    if (!payload) return { user: null as session_user | null }

    const user = await auth_service.find_authenticated(payload.id)

    return { user }
  })
  .macro({
    auth: (enabled: boolean | { verified?: boolean } = true) => ({
      resolve: async ({ user }) => {
        if (enabled === false) return

        if (!user) throw new ServerError(error_messages.unauthorized, 401)

        if (user.deactivated_at) {
          throw new ServerError(
            error_messages.user_disabled,
            403,
            "user_disabled"
          )
        }

        return { user }
      }
    }),
    role: (roles: user_role[]) => ({
      resolve: async ({ user }) => {
        if (!user) throw new ServerError(error_messages.unauthorized, 401)

        if (user.deactivated_at) {
          throw new ServerError(
            error_messages.user_disabled,
            403,
            "user_disabled"
          )
        }

        if (!roles.includes(user.role)) {
          throw new ServerError(error_messages.forbidden, 403)
        }

        return { user }
      }
    })
  })
