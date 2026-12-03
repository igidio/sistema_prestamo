import type { profile_insert } from "~/modules/profile/profile.schema"
import { profile_schema } from "~/modules/profile/profile.schema"
import type { Seeder } from "../../types"

const data: profile_insert[] = [
  {
    id: 1,
    ci: "1000001",
    ci_ext: "LP",
    first_name: "Ana",
    last_name: "Quispe Mamani",
    phone: "+59170000001",
    email: "admin@prestamo.bo",
    address: "Av. Arce 123, La Paz"
  },
  {
    id: 2,
    ci: "1000002",
    ci_ext: "SC",
    first_name: "Luis",
    last_name: "Flores Rojas",
    phone: "+59170000002",
    email: "asesor@prestamo.bo",
    address: "Calle 21 de Calacoto 456, La Paz"
  },
  {
    id: 3,
    ci: "1000003",
    ci_ext: "CB",
    first_name: "María",
    last_name: "Condori Huanca",
    phone: "+59170000003",
    email: "asesor2@prestamo.bo",
    address: "Av. América 789, Cochabamba"
  },
  {
    id: 4,
    ci: "1000004",
    ci_ext: "LP",
    first_name: "Carlos",
    last_name: "Mamani Choque",
    phone: "+59170000004",
    email: "asesor3@prestamo.bo",
    address: "Zona Villa Fátima 321, La Paz"
  },
  {
    id: 5,
    ci: "1000005",
    ci_ext: "OR",
    first_name: "Rosa",
    last_name: "Vargas Nina",
    phone: "+59170000005",
    email: "cajero@prestamo.bo",
    address: "Av. 6 de Agosto 654, Oruro"
  },
  {
    id: 6,
    ci: "1000006",
    ci_ext: "PT",
    first_name: "Jorge",
    last_name: "Ticona Apaza",
    phone: "+59170000006",
    email: "cajero2@prestamo.bo",
    address: "Calle Bolívar 987, Potosí"
  },
  {
    id: 7,
    ci: "1000007",
    ci_ext: "TJ",
    first_name: "Silvia",
    last_name: "Céspedes Loza",
    phone: "+59170000007",
    email: "cajero3@prestamo.bo",
    address: "Av. Las Américas 147, Tarija"
  },
  {
    id: 8,
    ci: "1000008",
    ci_ext: "BE",
    first_name: "Pedro",
    last_name: "Chávez Ríos",
    phone: "+59170000008",
    email: "inactivo1@prestamo.bo",
    address: "Calle Comercio 258, Trinidad"
  },
  {
    id: 9,
    ci: "1000009",
    ci_ext: "PD",
    first_name: "Lucía",
    last_name: "Arce Molina",
    phone: "+59170000009",
    email: "inactivo2@prestamo.bo",
    address: "Av. 9 de Febrero 369, Cobija"
  },
  {
    id: 10,
    ci: "1000010",
    ci_ext: "LP",
    first_name: "Diego",
    last_name: "Salazar Paredes",
    phone: "+59170000010",
    email: "inactivo3@prestamo.bo",
    address: "Calle 8 de Obrajes 741, La Paz"
  }
]

export default {
  data,
  type: profile_schema
} satisfies Seeder<typeof profile_schema>
