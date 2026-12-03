import type { Seeder } from "../../types"
import app_user_seeder from "./app_user.seeder"
import profile_seeder from "./profile.seeder"

export const dev_seeders: Seeder[] = [profile_seeder, app_user_seeder]
