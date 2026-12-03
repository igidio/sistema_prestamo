import { z } from "zod";

const date_string = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato aaaa-mm-dd.");

export const ReportQuerySchema = z.object({
  from: date_string.optional().describe("Desde."),
  to: date_string.optional().describe("Hasta."),
  status: z
    .enum(["in_custody", "in_auction"])
    .optional()
    .describe("Estado de custodia."),
  format: z.enum(["json", "csv"]).default("json").describe("Formato."),
});

export type ReportQuery = z.infer<typeof ReportQuerySchema>;
