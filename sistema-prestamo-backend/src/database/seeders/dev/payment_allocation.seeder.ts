import type { payment_allocation_insert } from "~/modules/payment/payment_allocation.schema";
import { payment_allocation_schema } from "~/modules/payment/payment_allocation.schema";
import type { Seeder } from "../../types";

const data: payment_allocation_insert[] = Array.from(
  { length: 5 },
  (_, index) => ({
    id: index + 1,
    payment_id: index + 1,
    installment_id: index + 2,
    capital: "1000.00",
    interest: "50.00",
    late_fee: "0.00",
  }),
);

export default {
  data,
  type: payment_allocation_schema,
} satisfies Seeder<typeof payment_allocation_schema>;
