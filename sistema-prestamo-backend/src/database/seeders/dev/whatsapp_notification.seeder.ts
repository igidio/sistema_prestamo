import type { whatsapp_notification_insert } from "~/modules/notification/whatsapp_notification.schema";
import { whatsapp_notification_schema } from "~/modules/notification/whatsapp_notification.schema";
import type { Seeder } from "../../types";

const date_offset = (days: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(12, 0, 0, 0);

  return date;
};

const data: whatsapp_notification_insert[] = [
  {
    id: 1,
    customer_id: 1,
    loan_id: 1,
    event: "loan_granted",
    mode: "wa_me",
    recipient_phone: "+59170000011",
    message_body:
      "Hola Ana Quispe Mamani, tu préstamo #0001 por Bs. 1.000,00 fue aprobado.",
    status: "sent",
    sent_at: date_offset(-60),
    created_by_id: 1,
  },
  {
    id: 2,
    customer_id: 2,
    loan_id: 2,
    event: "loan_granted",
    mode: "wa_me",
    recipient_phone: "+59170000012",
    message_body:
      "Hola Luis Flores Rojas, tu préstamo #0002 por Bs. 1.000,00 fue aprobado.",
    status: "sent",
    sent_at: date_offset(-60),
    created_by_id: 1,
  },
  {
    id: 3,
    customer_id: 2,
    loan_id: 2,
    payment_id: 1,
    event: "payment_registered",
    mode: "wa_me",
    recipient_phone: "+59170000012",
    message_body:
      "Hola Luis Flores Rojas, registramos tu pago de Bs. 1.050,00. Saldo pendiente: Bs. 0,00.",
    status: "sent",
    sent_at: date_offset(-30),
    created_by_id: 1,
  },
  {
    id: 4,
    customer_id: 3,
    loan_id: 3,
    event: "loan_granted",
    mode: "cloud_api",
    recipient_phone: "+59170000013",
    message_body:
      "Hola María Condori Huanca, tu préstamo #0003 por Bs. 1.000,00 fue aprobado.",
    status: "sent",
    sent_at: date_offset(-60),
    created_by_id: 1,
  },
  {
    id: 5,
    customer_id: 4,
    loan_id: 4,
    event: "loan_granted",
    mode: "cloud_api",
    recipient_phone: "+59170000014",
    message_body:
      "Hola Carlos Mamani Choque, tu préstamo #0004 por Bs. 1.000,00 fue aprobado.",
    status: "failed",
    error_message: "El número no está registrado en la cuenta de prueba.",
    created_by_id: 1,
  },
  {
    id: 6,
    customer_id: 5,
    loan_id: 5,
    payment_id: 4,
    event: "payment_registered",
    mode: "wa_me",
    recipient_phone: "+59170000015",
    message_body:
      "Hola Rosa Vargas Nina, registramos tu pago de Bs. 1.050,00. Saldo pendiente: Bs. 0,00.",
    status: "pending",
    created_by_id: 1,
  },
  {
    id: 7,
    customer_id: 6,
    loan_id: 6,
    event: "loan_granted",
    mode: "wa_me",
    recipient_phone: "+59170000016",
    message_body:
      "Hola Jorge Ticona Apaza, tu préstamo #0006 por Bs. 1.000,00 fue aprobado.",
    status: "cancelled",
    created_by_id: 1,
  },
  {
    id: 8,
    customer_id: 7,
    loan_id: 7,
    event: "due_reminder",
    mode: "wa_me",
    recipient_phone: "+59170000017",
    message_body:
      "Hola Silvia Céspedes Loza, tu préstamo #0007 vence pronto. Saldo pendiente: Bs. 1.050,00.",
    status: "pending",
    scheduled_for: date_offset(-1),
    created_by_id: 1,
  },
  {
    id: 9,
    customer_id: 8,
    loan_id: 8,
    event: "overdue_notice",
    mode: "cloud_api",
    recipient_phone: "+59170000018",
    message_body:
      "Hola Pedro Chávez Ríos, tu préstamo #0008 está vencido. Plazo de gracia: 45 días.",
    status: "sent",
    sent_at: date_offset(-2),
    created_by_id: 1,
  },
  {
    id: 10,
    customer_id: 9,
    loan_id: 9,
    event: "loan_granted",
    mode: "wa_me",
    recipient_phone: "+59170000019",
    message_body:
      "Hola Lucía Arce Molina, tu préstamo #0009 por Bs. 1.000,00 fue aprobado.",
    status: "sent",
    sent_at: date_offset(0),
    created_by_id: 1,
  },
];

export default {
  data,
  type: whatsapp_notification_schema,
} satisfies Seeder<typeof whatsapp_notification_schema>;
