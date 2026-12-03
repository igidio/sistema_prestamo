import { client } from "~/database";
import { whatsapp_notification_service } from "~/modules/notification/whatsapp_notification.service";

try {
  const count = await whatsapp_notification_service.schedule();

  console.log(`Notificaciones programadas creadas: ${count}`);
} finally {
  await client.end();
}
