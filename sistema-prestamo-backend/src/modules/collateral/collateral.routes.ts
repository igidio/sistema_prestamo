import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import { Elysia, t } from "elysia";
import { ServerError } from "~/classes/server_error";
import { error_messages } from "~/data/error_messages";
import { plugin_auth } from "~/plugins/auth";
import {
  CollateralAuctionSchema,
  CollateralCreateSchema,
  CollateralIdSchema,
  CollateralListQuerySchema,
  CollateralPhotoParamsSchema,
  CollateralUpdateSchema,
} from "./collateral.dto";
import { collateral_service } from "./collateral.service";

const photo_types = new Set(["image/jpeg", "image/png", "image/webp"]);
const photo_extensions = new Set(["jpg", "jpeg", "png", "webp"]);

export const collateral_routes = new Elysia({ prefix: "/api/collateral" })
  .use(plugin_auth)
  .get("/", async ({ query }) => await collateral_service.list(query), {
    auth: true,
    query: CollateralListQuerySchema,
  })
  .post(
    "/",
    async ({ body, user }) => await collateral_service.create(body, user),
    {
      auth: true,
      role: ["admin", "advisor"],
      body: CollateralCreateSchema,
    },
  )
  .post(
    "/:id/photo",
    async ({ params, body }) => {
      if (!photo_types.has(body.photo.type)) {
        throw new ServerError(error_messages.invalid_photo, 400);
      }

      const extension = body.photo.name.split(".").pop()?.toLowerCase();

      if (!extension || !photo_extensions.has(extension)) {
        throw new ServerError(error_messages.invalid_photo, 400);
      }

      const directory = `uploads/collateral/${params.id}`;
      const filename = `${randomUUID()}.${extension}`;
      const path = `collateral/${params.id}/${filename}`;

      await mkdir(directory, { recursive: true });
      await Bun.write(`${directory}/${filename}`, body.photo);

      return await collateral_service.add_photo(
        params.id,
        path,
        body.caption ?? undefined,
      );
    },
    {
      auth: true,
      role: ["admin", "advisor"],
      params: CollateralIdSchema,
      body: t.Object({
        photo: t.File({
          maxSize: "5m",
          type: ["image/jpeg", "image/png", "image/webp"],
        }),
        caption: t.Optional(t.String({ maxLength: 120 })),
      }),
    },
  )
  .delete(
    "/:id/photo/:photo_id",
    async ({ params }) => {
      const path = await collateral_service.remove_photo(
        params.id,
        params.photo_id,
      );

      await rm(`uploads/${path}`, { force: true });

      return { success: true };
    },
    {
      auth: true,
      role: ["admin", "advisor"],
      params: CollateralPhotoParamsSchema,
    },
  )
  .patch(
    "/:id/return",
    async ({ params }) => await collateral_service.return_collateral(params.id),
    {
      auth: true,
      role: ["admin", "cashier"],
      params: CollateralIdSchema,
    },
  )
  .patch(
    "/:id/auction",
    async ({ params, body, user }) =>
      await collateral_service.auction(params.id, body, user),
    {
      auth: true,
      role: ["admin"],
      params: CollateralIdSchema,
      body: CollateralAuctionSchema,
    },
  )
  .patch(
    "/:id",
    async ({ params, body }) =>
      await collateral_service.update(params.id, body),
    {
      auth: true,
      role: ["admin", "advisor"],
      params: CollateralIdSchema,
      body: CollateralUpdateSchema,
    },
  )
  .get("/:id", async ({ params }) => await collateral_service.get(params.id), {
    auth: true,
    params: CollateralIdSchema,
  });
