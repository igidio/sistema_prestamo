import { Elysia, status } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import {
  ForgotSchema,
  InvitationIdSchema,
  InvitationSchema,
  InvitationTokenSchema,
  LoginSchema,
  LogoutSchema,
  RefreshSchema,
  ResetSchema,
  SignupSchema
} from "./auth.dto"
import { auth_service } from "./auth.service"

export const auth_routes = new Elysia({ prefix: "/api/auth" })
  .use(plugin_auth)
  .post("/login", async ({ body }) => await auth_service.login(body), {
    auth: false,
    body: LoginSchema
  })
  .post("/refresh", async ({ body }) => await auth_service.refresh(body), {
    auth: false,
    body: RefreshSchema
  })
  .post(
    "/forgot",
    async ({ body }) => status(202, await auth_service.forgot(body)),
    {
      auth: false,
      body: ForgotSchema
    }
  )
  .post("/reset", async ({ body }) => await auth_service.reset(body), {
    auth: false,
    body: ResetSchema
  })
  .post(
    "/logout",
    async ({ body, user }) => await auth_service.logout(user, body),
    {
      auth: true,
      body: LogoutSchema
    }
  )
  .get("/me", async ({ user }) => await auth_service.me(user.id), {
    auth: true
  })
  .post(
    "/invitations",
    async ({ body, user }) => await auth_service.invite(body, user.id),
    {
      auth: true,
      role: ["admin"],
      body: InvitationSchema
    }
  )
  .get("/invitations", async () => await auth_service.list_invitations(), {
    auth: true,
    role: ["admin"]
  })
  .delete(
    "/invitations/:id",
    async ({ params }) => await auth_service.revoke_invitation(params.id),
    {
      auth: true,
      role: ["admin"],
      params: InvitationIdSchema
    }
  )
  .get(
    "/invitations/:token",
    async ({ params }) => await auth_service.validate_invitation(params.token),
    {
      auth: false,
      params: InvitationTokenSchema
    }
  )
  .post("/signup", async ({ body }) => await auth_service.signup(body), {
    auth: false,
    body: SignupSchema
  })
