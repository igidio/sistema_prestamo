import { Elysia } from "elysia";
import { plugin_auth } from "~/plugins/auth";
import { ReportQuerySchema } from "./report.dto";
import { dashboard_service, report_service } from "./report.service";

const csv_headers = (filename: string) => ({
  "Content-Type": "text/csv; charset=utf-8",
  "Content-Disposition": `attachment; filename="${filename}"`,
});

export const dashboard_routes = new Elysia({ prefix: "/api/dashboard" })
  .use(plugin_auth)
  .get("/", async () => await dashboard_service.get(), { auth: true });

export const report_routes = new Elysia({ prefix: "/api/report" })
  .use(plugin_auth)
  .get(
    "/overdue-portfolio",
    async ({ query, set }) => {
      const rows = await report_service.overdue(query);

      if (query.format === "csv") {
        Object.assign(
          set.headers,
          csv_headers(report_service.file_name("overdue")),
        );

        return report_service.csv.overdue(rows);
      }

      return { data: rows };
    },
    { auth: true, query: ReportQuerySchema },
  )
  .get(
    "/collections",
    async ({ query, set }) => {
      const rows = await report_service.collections(query);

      if (query.format === "csv") {
        Object.assign(
          set.headers,
          csv_headers(report_service.file_name("collections")),
        );

        return report_service.csv.collections(rows);
      }

      return { data: rows };
    },
    { auth: true, query: ReportQuerySchema },
  )
  .get(
    "/collateral-custody",
    async ({ query, set }) => {
      const rows = await report_service.custody(query);

      if (query.format === "csv") {
        Object.assign(
          set.headers,
          csv_headers(report_service.file_name("custody")),
        );

        return report_service.csv.custody(rows);
      }

      return { data: rows };
    },
    { auth: true, query: ReportQuerySchema },
  );
