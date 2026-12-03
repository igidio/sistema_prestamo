import { error_messages } from "~/data/error_messages";
import { ServerError } from "~/classes/server_error";
import type { ReportQuery } from "./report.dto";
import { dashboard_repository, report_repository } from "./report.repository";
import { csv_date, csv_money, file_date, to_csv } from "./csv";

const first_day = () => {
  const now = new Date();

  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);
};

const today = () => new Date().toISOString().slice(0, 10);

const receipt = (id: number) => `REC-${String(id).padStart(6, "0")}`;

const overdue_rows = async (query: ReportQuery) => {
  const rows = await report_repository.overdue_portfolio(query);

  return rows.map((row) => ({
    ...row,
    balance: Number(row.balance),
    late_fee_due: Number(row.late_fee_due),
  }));
};

const collection_rows = async (query: ReportQuery) => {
  const from = query.from ?? first_day();
  const to = query.to ?? today();

  if (from > to) {
    throw new ServerError(error_messages.invalid_date_range, 400);
  }

  const rows = await report_repository.collections({ from, to });

  return rows.map((row) => ({
    ...row,
    code: receipt(row.id),
    amount: Number(row.amount),
  }));
};

const custody_rows = async (query: ReportQuery) => {
  const rows = await report_repository.collateral_custody(query);

  return rows.map((row) => ({
    ...row,
    appraised_value: Number(row.appraised_value),
  }));
};

export const dashboard_service = {
  get: async () => await dashboard_repository.indicators(),
};

export const report_service = {
  overdue: overdue_rows,
  collections: collection_rows,
  custody: custody_rows,

  csv: {
    overdue: (rows: Awaited<ReturnType<typeof overdue_rows>>) =>
      to_csv(
        [
          "Cliente",
          "CI",
          "Préstamo",
          "Vencimiento",
          "Días de atraso",
          "Saldo",
          "Mora",
        ],
        rows.map((row) => [
          row.customer_name,
          row.customer_ci,
          `#${String(row.loan_id).padStart(4, "0")}`,
          csv_date(row.due_date),
          row.days_overdue ?? 0,
          csv_money(row.balance),
          csv_money(row.late_fee_due),
        ]),
      ),

    collections: (rows: Awaited<ReturnType<typeof collection_rows>>) =>
      to_csv(
        ["Recibo", "Cliente", "CI", "Préstamo", "Monto", "Método", "Fecha"],
        rows.map((row) => [
          row.code,
          row.customer_name,
          row.customer_ci,
          `#${String(row.loan_id).padStart(4, "0")}`,
          csv_money(row.amount),
          row.method,
          csv_date(row.paid_at),
        ]),
      ),

    custody: (rows: Awaited<ReturnType<typeof custody_rows>>) =>
      to_csv(
        [
          "Bien",
          "Cliente",
          "CI",
          "Tipo",
          "Avalúo",
          "Ubicación",
          "Estado",
          "Recibida",
        ],
        rows.map((row) => [
          row.description,
          row.customer_name,
          row.customer_ci,
          row.guarantee_type_name,
          csv_money(row.appraised_value),
          row.location,
          row.custody_status,
          csv_date(row.received_at),
        ]),
      ),
  },

  file_name: (kind: "overdue" | "collections" | "custody") => {
    const names = {
      overdue: "cartera-en-mora",
      collections: "cobros-por-rango",
      custody: "garantias-en-custodia",
    };

    return `${names[kind]}-${file_date()}.csv`;
  },
};
