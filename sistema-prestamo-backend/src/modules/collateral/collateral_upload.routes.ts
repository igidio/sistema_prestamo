import { Elysia } from "elysia";

const valid_folder = "collateral";

export const collateral_upload_routes = new Elysia().get(
  "/uploads/:folder/:id/:file",
  async ({ params }) => {
    if (
      params.folder !== valid_folder ||
      !/^\d+$/.test(params.id) ||
      !/^[a-zA-Z0-9._-]+$/.test(params.file)
    ) {
      return new Response("No encontrado", { status: 404 });
    }

    const file = Bun.file(
      `uploads/${params.folder}/${params.id}/${params.file}`,
    );

    if (!(await file.exists())) {
      return new Response("No encontrado", { status: 404 });
    }

    return file;
  },
);
