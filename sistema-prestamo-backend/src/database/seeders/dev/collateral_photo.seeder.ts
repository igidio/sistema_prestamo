import type { collateral_photo_insert } from "~/modules/collateral/collateral_photo.schema";
import { collateral_photo_schema } from "~/modules/collateral/collateral_photo.schema";
import type { Seeder } from "../../types";

const data: collateral_photo_insert[] = Array.from(
  { length: 11 },
  (_, index) => {
    const collateral_id = index + 1;

    return {
      id: collateral_id,
      collateral_id,
      path: `collateral/${collateral_id}/seed.svg`,
      caption: "Vista frontal del bien",
      sort_order: 0,
    };
  },
);

export default {
  data,
  type: collateral_photo_schema,
} satisfies Seeder<typeof collateral_photo_schema>;
