import type { reference_insert } from "~/modules/reference/reference.schema";
import { reference_schema } from "~/modules/reference/reference.schema";
import type { Seeder } from "../../types";

const relationships = [
  "hermana",
  "vecino",
  "compañero de trabajo",
  "hermano",
  "prima",
  "amigo",
  "vecina",
  "tío",
  "compañera de trabajo",
  "amiga",
];

const data: reference_insert[] = relationships.map((relationship, index) => ({
  id: index + 1,
  customer_id: index + 1,
  profile_id: index + 21,
  relationship,
  notes: "Referencia personal de ejemplo",
}));

export default {
  data,
  type: reference_schema,
} satisfies Seeder<typeof reference_schema>;
