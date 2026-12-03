import type { customer_insert } from "~/modules/customer/customer.schema";
import { customer_schema } from "~/modules/customer/customer.schema";
import type { Seeder } from "../../types";

const data: customer_insert[] = Array.from({ length: 10 }, (_, index) => ({
  id: index + 1,
  profile_id: index + 11,
  notes: `Cliente de ejemplo ${index + 1}`,
}));

export default {
  data,
  type: customer_schema,
} satisfies Seeder<typeof customer_schema>;
