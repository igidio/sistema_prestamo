import type { installment_insert } from "~/modules/loan/installment.schema";
import { installment_schema } from "~/modules/loan/installment.schema";
import type { Seeder } from "../../types";

const date_offset = (days: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

const data: installment_insert[] = Array.from({ length: 10 }, (_, index) => ({
  id: index + 1,
  loan_id: index + 1,
  number: 1,
  due_date:
    index === 0
      ? date_offset(-30)
      : index < 6
        ? date_offset(-30)
        : date_offset(30),
  capital_due: "1000.00",
  interest_due: "50.00",
}));

export default {
  data,
  type: installment_schema,
} satisfies Seeder<typeof installment_schema>;
