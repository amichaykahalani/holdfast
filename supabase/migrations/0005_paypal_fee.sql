-- PayPal's actual fee on the client's payment, as reported on the capture
-- (seller_receivable_breakdown.paypal_fee). Written by the
-- PAYMENT.CAPTURE.COMPLETED webhook and deducted from the freelancer's
-- payout in releaseFunds (src/lib/release.ts). Null = not known yet.
alter table payment_requests
  add column if not exists paypal_fee_cents integer
  check (paypal_fee_cents is null or paypal_fee_cents >= 0);

-- Backfill already-funded requests from the capture resource the webhook
-- logged on their `funded` escrow event — only when the fee is in the
-- request's own currency and is a plain 2-decimal amount.
update payment_requests pr
set paypal_fee_cents = round((e.metadata #>> '{seller_receivable_breakdown,paypal_fee,value}')::numeric * 100)::integer
from escrow_events e
where e.payment_request_id = pr.id
  and e.event_type = 'funded'
  and pr.paypal_fee_cents is null
  and upper(e.metadata #>> '{seller_receivable_breakdown,paypal_fee,currency_code}') = upper(pr.currency)
  and (e.metadata #>> '{seller_receivable_breakdown,paypal_fee,value}') ~ '^\d+(\.\d{1,2})?$';
