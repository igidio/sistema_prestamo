import { Elysia } from "elysia";
import { envs } from "./config/envs";
import { auth_routes } from "./modules/auth/auth.routes";
import { collateral_routes } from "./modules/collateral/collateral.routes";
import { collateral_upload_routes } from "./modules/collateral/collateral_upload.routes";
import { customer_routes } from "./modules/customer/customer.routes";
import { guarantee_type_routes } from "./modules/guarantee_type/guarantee_type.routes";
import { health_routes } from "./modules/health/health.routes";
import { loan_routes } from "./modules/loan/loan.routes";
import { whatsapp_notification_routes } from "./modules/notification/whatsapp_notification.routes";
import { payment_routes } from "./modules/payment/payment.routes";
import {
  dashboard_routes,
  report_routes,
} from "./modules/report/report.routes";
import { account_routes } from "./modules/user/account.routes";
import { user_routes } from "./modules/user/user.routes";
import { plugin_error } from "./plugins/error";

const app = new Elysia()
  .use(plugin_error)
  .use(health_routes)
  .use(auth_routes)
  .use(user_routes)
  .use(account_routes)
  .use(guarantee_type_routes)
  .use(customer_routes)
  .use(loan_routes)
  .use(payment_routes)
  .use(collateral_routes)
  .use(collateral_upload_routes)
  .use(whatsapp_notification_routes)
  .use(dashboard_routes)
  .use(report_routes)
  .listen(envs.port);

console.log(`API en http://${app.server?.hostname}:${app.server?.port}`);
