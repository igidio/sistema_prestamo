import type { Seeder } from "../../types"
import guarantee_type_rate_seeder from "./guarantee_type_rate.seeder"
import guarantee_type_seeder from "./guarantee_type.seeder"

export const prod_seeders: Seeder[] = [guarantee_type_seeder, guarantee_type_rate_seeder]
