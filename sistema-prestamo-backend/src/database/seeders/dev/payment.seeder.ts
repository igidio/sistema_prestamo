import type { payment_insert } from "~/modules/payment/payment.schema";
import { payment_schema } from "~/modules/payment/payment.schema";
import type { Seeder } from "../../types";

const timestamp_offset = (days: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(12, 0, 0, 0);

  return date;
};

const data: payment_insert[] = [
  {
    id: 1,
    loan_id: 2,
    cashier_id: 5,
    amount: "1050.00",
    method: "cash",
    kind: "payment",
    paid_at: timestamp_offset(-30),
    notes: "Pago puntual",
  },
  {
    id: 2,
    loan_id: 3,
    cashier_id: 5,
    amount: "1050.00",
    method: "cash",
    kind: "payment",
    paid_at: timestamp_offset(-30),
    notes: "Pago puntual",
  },
  {
    id: 3,
    loan_id: 4,
    cashier_id: 5,
    amount: "1050.00",
    method: "qr",
    kind: "payment",
    paid_at: timestamp_offset(-30),
    notes: "Pago puntual",
  },
  {
    id: 4,
    loan_id: 5,
    cashier_id: 5,
    amount: "1050.00",
    method: "transfer",
    kind: "payment",
    paid_at: timestamp_offset(-25),
    notes: "Pago con cinco días de atraso",
  },
  {
    id: 5,
    loan_id: 6,
    cashier_id: 5,
    amount: "1050.00",
    method: "cash",
    kind: "payment",
    paid_at: timestamp_offset(-25),
    notes: "Pago con cinco días de atraso",
  },
];

export default {
  data,
  type: payment_schema,
} satisfies Seeder<typeof payment_schema>;
