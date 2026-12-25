-- READ-ONLY audit: did any payment_requests row get altered from the
-- browser while the 0001 client write policies were in place (fixed in
-- migration 0006)? Run manually in the Supabase SQL editor. Every statement
-- is a SELECT — nothing is modified.
--
-- Source of truth: the `funded` escrow_events row, whose metadata is the
-- PAYMENT.CAPTURE.COMPLETED webhook resource (signature-verified, written
-- with the service role — never writable by the client).
--
-- Limitation: the table keeps no history, so a value that was changed and
-- later changed back is invisible here. For full certainty, also reconcile
-- against PayPal's own activity / payouts reports.


-- 0) Every RLS policy that lets a client role write anything — in public
--    AND storage (the migrations create no storage policies, but some may
--    exist from the dashboard). After migration 0006, expected: only the
--    freelancers insert/update policies, nothing on payment_requests.
select schemaname, tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname in ('public', 'storage')
  and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
order by schemaname, tablename, policyname;

-- 0b) Table-level write privileges still granted to the client roles.
select table_schema, table_name, grantee, string_agg(privilege_type, ', ') as privileges
from information_schema.role_table_grants
where grantee in ('anon', 'authenticated')
  and table_schema = 'public'
  and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')
group by table_schema, table_name, grantee
order by table_name, grantee;


-- 1) Funded requests whose amount, currency, request id or order id differs
--    from what PayPal actually captured. Expected result: 0 rows.
select
  pr.id,
  pr.status,
  pr.amount_cents                                              as db_amount_cents,
  round((e.metadata #>> '{amount,value}')::numeric * 100)::int as captured_cents,
  pr.currency                                                  as db_currency,
  e.metadata #>> '{amount,currency_code}'                      as captured_currency,
  e.metadata ->> 'custom_id'                                   as capture_custom_id,
  pr.paypal_order_id                                           as db_order_id,
  coalesce(e.metadata #>> '{supplementary_data,related_ids,order_id}', e.metadata ->> 'id')
                                                               as captured_order_id
from payment_requests pr
join escrow_events e
  on e.payment_request_id = pr.id and e.event_type = 'funded'
where round((e.metadata #>> '{amount,value}')::numeric * 100)::int is distinct from pr.amount_cents
   or upper(e.metadata #>> '{amount,currency_code}') is distinct from upper(pr.currency)
   or (e.metadata ->> 'custom_id') is distinct from pr.id::text
   or pr.paypal_order_id is distinct from
      coalesce(e.metadata #>> '{supplementary_data,related_ids,order_id}', e.metadata ->> 'id');


-- 2) Requests past the payment stage with no `funded` event at all — i.e.
--    the status was moved forward without PayPal ever confirming a payment.
--    Expected result: 0 rows.
select pr.id, pr.status, pr.amount_cents, pr.funded_at, pr.created_at
from payment_requests pr
where pr.status not in ('draft', 'awaiting_payment')
  and not exists (
    select 1 from escrow_events e
    where e.payment_request_id = pr.id and e.event_type = 'funded'
  );


-- 3) Payouts that were requested for more than was captured: the payout
--    plus the fees recorded alongside it should equal the captured amount
--    (paypal_fee_cents is absent on payouts made before it was deducted,
--    so it counts as 0 there). Expected result: 0 rows.
select
  pr.id,
  pr.status,
  round((f.metadata #>> '{amount,value}')::numeric * 100)::int as captured_cents,
  (p.metadata ->> 'amount_cents')::int                         as payout_cents,
  (p.metadata ->> 'fee_cents')::int                            as platform_fee_cents,
  coalesce((p.metadata ->> 'paypal_fee_cents')::int, 0)        as paypal_fee_cents,
  p.created_at                                                 as payout_requested_at
from payment_requests pr
join escrow_events f
  on f.payment_request_id = pr.id and f.event_type = 'funded'
join escrow_events p
  on p.payment_request_id = pr.id and p.event_type = 'payout_requested'
where (p.metadata ->> 'amount_cents')::int
      + (p.metadata ->> 'fee_cents')::int
      + coalesce((p.metadata ->> 'paypal_fee_cents')::int, 0)
      > round((f.metadata #>> '{amount,value}')::numeric * 100)::int;


-- 4) More than one payout requested for the same request (only expected if
--    you deliberately reset a request to work_submitted to retry a failed
--    payout — check each one against PayPal).
select payment_request_id, count(*) as payouts, min(created_at), max(created_at)
from escrow_events
where event_type = 'payout_requested'
group by payment_request_id
having count(*) > 1;


-- 5) Review-window tampering: a deadline that doesn't match the request's
--    review window, or a submission with no `submitted` event behind it
--    (both would let the cron auto-release early). Expected result: 0 rows.
select
  pr.id, pr.status, pr.review_window_hours, pr.submitted_at, pr.review_deadline,
  exists (
    select 1 from escrow_events e
    where e.payment_request_id = pr.id and e.event_type = 'submitted'
  ) as has_submitted_event
from payment_requests pr
where pr.submitted_at is not null
  and (
    abs(extract(epoch from (pr.review_deadline - pr.submitted_at)) - pr.review_window_hours * 3600) > 60
    or not exists (
      select 1 from escrow_events e
      where e.payment_request_id = pr.id and e.event_type = 'submitted'
    )
  );
