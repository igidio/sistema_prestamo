import { describe, expect, it } from "bun:test";
import {
  due_reminder_body,
  loan_granted_body,
  overdue_notice_body,
  payment_registered_body,
} from "./templates";

const data = {
  customer_name: "Ana Quispe Mamani",
  loan_id: 1,
  amount: 1000,
  monthly_rate: 5,
  term_months: 1,
  due_date: "2026-12-03",
  balance: 1050,
  late_fee_due: 25,
  days_overdue: 28,
  auction_after_days: 30,
};

describe("templates", () => {
  it("arma el préstamo con Bs. y fecha dd/mm/aaaa", () => {
    const body = loan_granted_body(data);

    expect(body).toContain("#0001");
    expect(body).toContain("Bs. 1.000,00");
    expect(body).toContain("03/12/2026");
  });

  it("arma el pago con el saldo", () => {
    const body = payment_registered_body({
      ...data,
      amount_paid: 500,
      paid_at: "2026-12-03T12:00:00.000Z",
    });

    expect(body).toContain("Bs. 500,00");
    expect(body).toContain("Bs. 1.050,00");
  });

  it("arma el recordatorio y el aviso de atraso", () => {
    expect(due_reminder_body(data)).toContain("03/12/2026");
    expect(overdue_notice_body(data)).toContain("Bs. 25,00");
    expect(overdue_notice_body(data)).toContain("28 días");
  });
});
