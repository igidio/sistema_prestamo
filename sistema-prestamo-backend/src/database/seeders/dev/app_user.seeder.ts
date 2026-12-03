import { hash_password } from "~/helpers/crypto";
import type { app_user_insert } from "~/modules/user/app_user.schema";
import { app_user_schema } from "~/modules/user/app_user.schema";
import type { Seeder } from "../../types";

const deactivated_at = new Date();

const data: app_user_insert[] = [
  {
    id: 1,
    profile_id: 1,
    username: "admin",
    email: "admin@prestamo.bo",
    password: "password",
    role: "admin",
  },
  {
    id: 2,
    profile_id: 2,
    username: "asesor",
    email: "asesor@prestamo.bo",
    password: "password",
    role: "advisor",
  },
  {
    id: 3,
    profile_id: 3,
    username: "asesor2",
    email: "asesor2@prestamo.bo",
    password: "password",
    role: "advisor",
  },
  {
    id: 4,
    profile_id: 4,
    username: "asesor3",
    email: "asesor3@prestamo.bo",
    password: "password",
    role: "advisor",
  },
  {
    id: 5,
    profile_id: 5,
    username: "cajero",
    email: "cajero@prestamo.bo",
    password: "password",
    role: "cashier",
  },
  {
    id: 6,
    profile_id: 6,
    username: "cajero2",
    email: "cajero2@prestamo.bo",
    password: "password",
    role: "cashier",
  },
  {
    id: 7,
    profile_id: 7,
    username: "cajero3",
    email: "cajero3@prestamo.bo",
    password: "password",
    role: "cashier",
  },
  {
    id: 8,
    profile_id: 8,
    username: "inactivo1",
    email: "inactivo1@prestamo.bo",
    password: "password",
    role: "advisor",
    deactivated_at,
  },
  {
    id: 9,
    profile_id: 9,
    username: "inactivo2",
    email: "inactivo2@prestamo.bo",
    password: "password",
    role: "cashier",
    deactivated_at,
  },
  {
    id: 10,
    profile_id: 10,
    username: "inactivo3",
    email: "inactivo3@prestamo.bo",
    password: "password",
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
