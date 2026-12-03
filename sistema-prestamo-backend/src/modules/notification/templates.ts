export interface notification_loan_data {
  customer_name: string;
  loan_id: number;
  amount: number;
  monthly_rate: number;
  term_months: number;
  due_date: string;
  balance: number;
  late_fee_due: number;
  days_overdue: number;
  auction_after_days: number;
}

const money = (value: number) =>
  `Bs. ${new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;

const date = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split("-");

  return `${day}/${month}/${year}`;
};

const code = (loan_id: number) => `#${String(loan_id).padStart(4, "0")}`;

export const loan_granted_body = (data: notification_loan_data) =>
  `Hola ${data.customer_name}, tu préstamo ${code(data.loan_id)} por ${money(data.amount)} fue aprobado. Tasa ${data.monthly_rate}% mensual, plazo ${data.term_months} meses y vencimiento ${date(data.due_date)}.`;

export const payment_registered_body = (
  data: notification_loan_data & { amount_paid: number; paid_at: string },
) =>
  `Hola ${data.customer_name}, registramos tu pago de ${money(data.amount_paid)} el ${date(data.paid_at)}. Saldo pendiente: ${money(data.balance)}.`;

export const due_reminder_body = (data: notification_loan_data) =>
  `Hola ${data.customer_name}, tu préstamo ${code(data.loan_id)} vence el ${date(data.due_date)}. Saldo pendiente: ${money(data.balance)}.`;

export const overdue_notice_body = (data: notification_loan_data) =>
  `Hola ${data.customer_name}, tu préstamo ${code(data.loan_id)} lleva ${data.days_overdue} días de atraso. Mora pendiente: ${money(data.late_fee_due)}. Plazo de gracia: ${data.auction_after_days} días.`;
