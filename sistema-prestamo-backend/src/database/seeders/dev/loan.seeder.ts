import type { loan_insert } from "~/modules/loan/loan.schema";
import { loan_schema } from "~/modules/loan/loan.schema";
import type { Seeder } from "../../types";

const date_offset = (days: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

const overdue = { start_date: date_offset(-60), due_date: date_offset(-30) };
const settled = { start_date: date_offset(-60), due_date: date_offset(-30) };
const current = { start_date: date_offset(0), due_date: date_offset(30) };

const data: loan_insert[] = [
  {
    id: 1,
    customer_id: 1,
    guarantee_type_id: 1,
    advisor_id: 2,
    amount: "1000.00",
    term_months: 1,
    payment_modality: "single_payment",
    monthly_rate: "5.00",
    late_daily_rate: "0.50",
    start_date: overdue.start_date,
    due_date: overdue.due_date,
    status: "active",
    notes: "Préstamo vencido de ejemplo",
  },
  ...Array.from({ length: 3 }, (_, index) => ({
    id: index + 2,
    customer_id: index + 2,
    guarantee_type_id: index + 2,
    advisor_id: 2,
    amount: "1000.00",
    term_months: 1,
    payment_modality: "single_payment" as const,
    monthly_rate: "5.00",
    late_daily_rate: "0.50",
    start_date: settled.start_date,
    due_date: settled.due_date,
    status: "paid" as const,
    notes: "Préstamo pagado puntualmente",
  })),
  ...Array.from({ length: 2 }, (_, index) => ({
    id: index + 5,
    customer_id: index + 5,
    guarantee_type_id: index + 1,
    advisor_id: 3,
    amount: "1000.00",
    term_months: 1,
    payment_modality: "single_payment" as const,
    monthly_rate: "5.00",
    late_daily_rate: "0.50",
    start_date: settled.start_date,
    due_date: settled.due_date,
    status: "paid" as const,
    notes: "Préstamo pagado con atraso",
  })),
  ...Array.from({ length: 4 }, (_, index) => ({
    id: index + 7,
    customer_id: index + 7,
    guarantee_type_id: index + 1,
    advisor_id: 2,
    amount: "1000.00",
    term_months: 1,
    payment_modality: "single_payment" as const,
    monthly_rate: "5.00",
    late_daily_rate: "0.50",
    start_date: current.start_date,
    due_date: current.due_date,
    status: "active" as const,
    notes: "Préstamo vigente de ejemplo",
  })),
];

export default {
  data,
  type: loan_schema,
} satisfies Seeder<typeof loan_schema>;
