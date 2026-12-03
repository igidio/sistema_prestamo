import { client } from "~/database";
import { collateral_service } from "~/modules/collateral/collateral.service";

try {
  const count = await collateral_service.evaluate_due();

  console.log(`Garantías enviadas a remate: ${count}`);
} finally {
  await client.end();
}
