import { hash_password } from "~/helpers/crypto";
import type { app_user_insert } from "~/modules/user/app_user.schema";
import { app_user_schema } from "~/modules/user/app_user.schema";
import type { Seeder } from "../../types";

const deactivated_at = new Date();

const data: app_user_insert[] = [
  {
    id: 1,
    profile_id: 1,
    email: "admin@prestamo.bo",
    password: "prestamo123",
    role: "admin",
  },
  {
    id: 2,
    profile_id: 2,
    email: "asesor@prestamo.bo",
    password: "prestamo123",
    role: "advisor",
  },
  {
    id: 3,
    profile_id: 3,
    email: "asesor2@prestamo.bo",
    password: "prestamo123",
    role: "advisor",
  },
  {
    id: 4,
    profile_id: 4,
    email: "asesor3@prestamo.bo",
    password: "prestamo123",
    role: "advisor",
  },
  {
    id: 5,
    profile_id: 5,
    email: "cajero@prestamo.bo",
    password: "prestamo123",
    role: "cashier",
  },
  {
    id: 6,
    profile_id: 6,
    email: "cajero2@prestamo.bo",
    password: "prestamo123",
    role: "cashier",
  },
  {
    id: 7,
    profile_id: 7,
    email: "cajero3@prestamo.bo",
    password: "prestamo123",
    role: "cashier",
  },
  {
    id: 8,
    profile_id: 8,
    email: "inactivo1@prestamo.bo",
    password: "prestamo123",
    role: "advisor",
    deactivated_at,
  },
  {
    id: 9,
    profile_id: 9,
    email: "inactivo2@prestamo.bo",
    password: "prestamo123",
    role: "cashier",
    deactivated_at,
  },
  {
    id: 10,
    profile_id: 10,
    email: "inactivo3@prestamo.bo",
    password: "prestamo123",
    role: "advisor",
    deactivated_at,
  },
];

const data_with_hashed_passwords: app_user_insert[] = await Promise.all(
  data.map(async (user) => ({
    ...user,
    password: await hash_password(user.password),
  })),
);

export default {
  data: data_with_hashed_passwords,
  type: app_user_schema,
} satisfies Seeder<typeof app_user_schema>;
