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
  },
  {
    id: 11,
    ci: "3000001",
    ci_ext: "LP",
    first_name: "Juan",
    last_name: "Pérez Quispe",
    phone: "+59171000011",
    email: "cliente1@example.bo",
    address: "Av. Buenos Aires 101, La Paz"
  },
  {
    id: 12,
    ci: "3000002",
    ci_ext: "SC",
    first_name: "María",
    last_name: "González Rojas",
    phone: "+59171000012",
    email: "cliente2@example.bo",
    address: "Calle Sucre 202, Santa Cruz"
  },
  {
    id: 13,
    ci: "3000003",
    ci_ext: "CB",
    first_name: "Pedro",
    last_name: "Rodríguez Mamani",
    phone: "+59171000013",
    email: "cliente3@example.bo",
    address: "Av. Heroínas 303, Cochabamba"
  },
  {
    id: 14,
    ci: "3000004",
    ci_ext: "LP",
    first_name: "Ana",
    last_name: "Fernández Loza",
    phone: "+59171000014",
    email: "cliente4@example.bo",
    address: "Calle 6 de Agosto 404, La Paz"
  },
  {
    id: 15,
    ci: "3000005",
    ci_ext: "OR",
    first_name: "Luis",
    last_name: "Sánchez Nina",
    phone: "+59171000015",
    email: "cliente5@example.bo",
    address: "Av. Civica 505, Oruro"
  },
  {
    id: 16,
    ci: "3000006",
    ci_ext: "PT",
    first_name: "Carla",
    last_name: "Ramírez Apaza",
    phone: "+59171000016",
    email: "cliente6@example.bo",
    address: "Calle Quijarro 606, Potosí"
  },
  {
    id: 17,
    ci: "3000007",
    ci_ext: "TJ",
    first_name: "Jorge",
    last_name: "Torres Céspedes",
    phone: "+59171000017",
    email: "cliente7@example.bo",
    address: "Av. Las Américas 707, Tarija"
  },
  {
    id: 18,
    ci: "3000008",
    ci_ext: "BE",
    first_name: "Silvia",
    last_name: "Mendoza Chávez",
    phone: "+59171000018",
    email: "cliente8@example.bo",
    address: "Calle Comercio 808, Trinidad"
  },
  {
    id: 19,
    ci: "3000009",
    ci_ext: "PD",
    first_name: "Diego",
    last_name: "Castillo Arce",
    phone: "+59171000019",
    email: "cliente9@example.bo",
    address: "Av. 9 de Febrero 909, Cobija"
  },
  {
    id: 20,
    ci: "3000010",
    ci_ext: "LP",
    first_name: "Rosa",
    last_name: "Herrera Molina",
    phone: "+59171000020",
    email: "cliente10@example.bo",
    address: "Calle Obrajes 1010, La Paz"
  },
  {
    id: 21,
    ci: "4000001",
    ci_ext: "LP",
    first_name: "Marta",
    last_name: "Quispe Flores",
    phone: "+59172000021",
    email: "ref1@example.bo",
    address: "Av. Arce 111, La Paz"
  },
  {
    id: 22,
    ci: "4000002",
    ci_ext: "SC",
    first_name: "Raúl",
    last_name: "Flores Vargas",
    phone: "+59172000022",
    email: "ref2@example.bo",
    address: "Calle 24 de Septiembre 222, Santa Cruz"
  },
  {
    id: 23,
    ci: "4000003",
    ci_ext: "CB",
    first_name: "Elena",
    last_name: "Vargas Condori",
    phone: "+59172000023",
    email: "ref3@example.bo",
    address: "Av. Ayacucho 333, Cochabamba"
  },
  {
    id: 24,
    ci: "4000004",
    ci_ext: "LP",
    first_name: "Hugo",
    last_name: "Mamani Ticona",
    phone: "+59172000024",
    email: "ref4@example.bo",
    address: "Calle Sagárnaga 444, La Paz"
  },
  {
    id: 25,
    ci: "4000005",
    ci_ext: "OR",
    first_name: "Lucía",
    last_name: "Rojas Céspedes",
    phone: "+59172000025",
    email: "ref5@example.bo",
    address: "Av. 6 de Octubre 555, Oruro"
  },
  {
    id: 26,
    ci: "4000006",
    ci_ext: "PT",
    first_name: "Carlos",
    last_name: "Nina Apaza",
    phone: "+59172000026",
    email: "ref6@example.bo",
    address: "Calle Bolívar 666, Potosí"
  },
  {
    id: 27,
    ci: "4000007",
    ci_ext: "TJ",
    first_name: "Patricia",
    last_name: "Loza Ríos",
    phone: "+59172000027",
    email: "ref7@example.bo",
    address: "Av. Domingo Paz 777, Tarija"
  },
  {
    id: 28,
    ci: "4000008",
    ci_ext: "BE",
    first_name: "Mario",
    last_name: "Ríos Chávez",
    phone: "+59172000028",
    email: "ref8@example.bo",
    address: "Calle 18 de Junio 888, Trinidad"
  },
  {
    id: 29,
    ci: "4000009",
    ci_ext: "PD",
    first_name: "Sofía",
    last_name: "Arce Paredes",
    phone: "+59172000029",
    email: "ref9@example.bo",
    address: "Av. 9 de Febrero 999, Cobija"
  },
  {
    id: 30,
    ci: "4000010",
    ci_ext: "LP",
    first_name: "Fernando",
    last_name: "Paredes Salazar",
    phone: "+59172000030",
    email: "ref10@example.bo",
    address: "Calle 8 de Obrajes 1110, La Paz"
  }
]

export default {
  data,
  type: profile_schema
} satisfies Seeder<typeof profile_schema>
