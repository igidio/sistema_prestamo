create or replace view v_installment_status as
with paid as (
  select
    a.installment_id,
    sum(a.capital) as capital_paid,
    sum(a.interest) as interest_paid
  from payment_allocation a
  join payment p on p.id = a.payment_id
  where a.deleted_at is null
    and a.installment_id is not null
    and p.deleted_at is null
    and p.deactivated_at is null
  group by a.installment_id
),
base as (
  select
    i.id,
    i.loan_id,
    i.number,
    i.due_date,
    i.capital_due,
    i.interest_due,
    coalesce(pd.capital_paid, 0) as capital_paid,
    coalesce(pd.interest_paid, 0) as interest_paid,
    greatest(i.capital_due - coalesce(pd.capital_paid, 0), 0) as capital_outstanding,
    greatest(i.interest_due - coalesce(pd.interest_paid, 0), 0) as interest_outstanding,
    l.late_daily_rate,
    g.late_fee_cap_percent
  from installment i
  join loan l on l.id = i.loan_id
  join guarantee_type g on g.id = l.guarantee_type_id
  left join paid pd on pd.installment_id = i.id
  where i.deleted_at is null
    and l.deleted_at is null
)
select
  id as installment_id,
  loan_id,
  number,
  due_date,
  capital_due,
  interest_due,
  capital_paid,
  interest_paid,
  capital_outstanding,
  interest_outstanding,
  greatest(current_date - due_date, 0) as days_overdue,
  round(
    least(
      (capital_outstanding + interest_outstanding) * late_daily_rate / 100
        * greatest(current_date - due_date, 0),
      (capital_outstanding + interest_outstanding) * late_fee_cap_percent / 100
    ),
    2
  ) as late_fee,
  case
    when capital_outstanding + interest_outstanding <= 0.005 then 'paid'
    when due_date < current_date then 'overdue'
    when capital_paid + interest_paid > 0 then 'partial'
    else 'pending'
  end as status
from base;

create or replace view v_loan_balance as
with alloc as (
  select
    p.loan_id,
    sum(a.capital) as capital_paid,
    sum(a.interest) as interest_paid,
    sum(a.late_fee) as late_fee_net
  from payment p
  join payment_allocation a on a.payment_id = p.id
  where p.deleted_at is null
    and p.deactivated_at is null
    and a.deleted_at is null
  group by p.loan_id
),
inst as (
  select
    loan_id,
    sum(capital_due) as capital_total,
    sum(interest_due) as interest_total,
    sum(capital_outstanding) as capital_outstanding,
    sum(interest_outstanding) as interest_outstanding,
    sum(late_fee) as late_fee_calculated,
    max(case when status = 'overdue' then days_overdue else 0 end) as days_overdue
  from v_installment_status
  group by loan_id
)
select
  l.id as loan_id,
  l.customer_id,
  l.status,
  l.amount,
  l.term_months,
  l.monthly_rate,
  l.late_daily_rate,
  l.start_date,
  l.due_date,
  coalesce(inst.capital_total, 0) as capital_total,
  coalesce(inst.interest_total, 0) as interest_total,
  l.amount + coalesce(inst.interest_total, 0) as total_to_pay,
  coalesce(a.capital_paid, 0) as capital_paid,
  coalesce(a.interest_paid, 0) as interest_paid,
  coalesce(inst.capital_outstanding, 0) as capital_outstanding,
  coalesce(inst.interest_outstanding, 0) as interest_outstanding,
  greatest(coalesce(inst.late_fee_calculated, 0) + coalesce(a.late_fee_net, 0), 0)
    as late_fee_due,
  coalesce(inst.capital_outstanding, 0)
    + coalesce(inst.interest_outstanding, 0)
    + greatest(coalesce(inst.late_fee_calculated, 0) + coalesce(a.late_fee_net, 0), 0)
    as balance,
  coalesce(inst.days_overdue, 0) as days_overdue,
  (coalesce(inst.days_overdue, 0) > 0
    and coalesce(inst.capital_outstanding, 0)
      + coalesce(inst.interest_outstanding, 0) > 0.005) as is_overdue
from loan l
left join inst on inst.loan_id = l.id
left join alloc a on a.loan_id = l.id
where l.deleted_at is null;

create or replace view v_customer_stats as
with loan_stats as (
  select
    l.customer_id,
    count(*) as loan_count,
    count(*) filter (where b.is_overdue and b.balance > 0.005) as overdue_loan_count,
    coalesce(max(b.days_overdue), 0) as max_days_overdue,
    bool_or(b.is_overdue and b.balance > 0.005) as has_overdue_loan
  from loan l
  join v_loan_balance b on b.loan_id = l.id
  where l.deleted_at is null
  group by l.customer_id
),
late as (
  select distinct l.customer_id
  from payment p
  join payment_allocation a on a.payment_id = p.id
  join installment i on i.id = a.installment_id
  join loan l on l.id = p.loan_id
  where p.deleted_at is null
    and p.deactivated_at is null
    and a.deleted_at is null
    and p.paid_at::date > i.due_date
)
select
  c.id as customer_id,
  coalesce(s.loan_count, 0) as loan_count,
  coalesce(s.overdue_loan_count, 0) as overdue_loan_count,
  coalesce(s.max_days_overdue, 0) as max_days_overdue,
  coalesce(s.has_overdue_loan, false) as has_overdue_loan,
  case
    when coalesce(s.loan_count, 0) = 0 then 'no_history'
    when coalesce(s.has_overdue_loan, false) then 'delinquent'
    when exists (select 1 from late la where la.customer_id = c.id) then 'with_delay'
    else 'on_time'
  end as credit_rating
from customer c
left join loan_stats s on s.customer_id = c.id
where c.deleted_at is null;
