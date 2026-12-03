import type { serial_insert } from "~/modules/collateral/serial.schema";
import { serial_schema } from "~/modules/collateral/serial.schema";
import type { Seeder } from "../../types";

const data: serial_insert[] = [
  {
    id: 1,
    collateral_id: 1,
    kind: "mobile",
    value: "IMEI-356938035643809",
    detail: "IMEI del iPhone 13",
  },
  {
    id: 2,
    collateral_id: 2,
    kind: "vehicle",
    value: "PLACA-1234ABC",
    detail: "Placa de la motocicleta",
  },
  {
    id: 3,
    collateral_id: 3,
    kind: "other",
    value: "JOYA-ORO-001",
    detail: "Grabado interior del anillo",
  },
  {
    id: 4,
    collateral_id: 5,
    kind: "laptop",
    value: "SN-5CD1234ABC",
    detail: "Serie de la laptop Lenovo",
  },
  {
    id: 5,
    collateral_id: 6,
    kind: "vehicle",
    value: "PLACA-5678DEF",
    detail: "Placa del Toyota Corolla",
  },
  {
    id: 6,
    collateral_id: 7,
    kind: "other",
    value: "JOYA-PLATA-002",
    detail: "Grabado de la cadena",
  },
  {
    id: 7,
    collateral_id: 9,
    kind: "mobile",
    value: "IMEI-356938035643817",
    detail: "IMEI del Samsung Galaxy",
  },
  {
    id: 8,
    collateral_id: 10,
    kind: "vehicle",
    value: "PLACA-9012GHI",
    detail: "Placa de la Honda CB190",
  },
  {
    id: 9,
    collateral_id: 11,
    kind: "mobile",
    value: "IMEI-356938035643825",
    detail: "IMEI del iPhone 11",
  },
];

export default {
  data,
  type: serial_schema,
} satisfies Seeder<typeof serial_schema>;
