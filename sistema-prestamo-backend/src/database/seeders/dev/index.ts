import type { Seeder } from "../../types"
import app_user_seeder from "./app_user.seeder"
import collateral_seeder from "./collateral.seeder"
import customer_seeder from "./customer.seeder"
import installment_seeder from "./installment.seeder"
import loan_seeder from "./loan.seeder"
import payment_allocation_seeder from "./payment_allocation.seeder"
import payment_seeder from "./payment.seeder"
import profile_seeder from "./profile.seeder"
import reference_seeder from "./reference.seeder"

export const dev_seeders: Seeder[] = [
  profile_seeder,
  app_user_seeder,
  customer_seeder,
  reference_seeder,
  loan_seeder,
  installment_seeder,
  payment_seeder,
  payment_allocation_seeder,
  collateral_seeder
]
