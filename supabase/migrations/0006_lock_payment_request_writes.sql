-- Security fix: freelancers could write payment_requests directly from the
-- browser with the anon key + their session (the 0001 insert/update
-- policies were per-row, not per-column). That allowed e.g. raising
-- amount_cents after the client paid, or forcing status/review_deadline so
-- the cron sweep pays out — and bypassing the server-side amount limits.
--
-- From now on payment_requests is read-only from the client. All writes go
-- through server code (POST /api/payment-requests, the markSubmitted server
-- action, the PayPal webhook, releaseFunds) which checks the session,
-- ownership and the status transition, and writes with the service-role
-- client.

-- Drop every policy that grants a write on payment_requests — by name for
-- the known ones, and by catalog lookup for anything added outside the
-- migrations (e.g. in the Supabase dashboard). An `ALL` policy also grants
-- SELECT, which is why the select-own policy is re-asserted below.
drop policy if exists "payment_requests_insert_own" on payment_requests;
drop policy if exists "payment_requests_update_own" on payment_requests;
drop policy if exists "payment_requests_delete_own" on payment_requests;

do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'payment_requests'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  loop
    execute format('drop policy %I on public.payment_requests', p.policyname);
  end loop;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'payment_requests'
      and policyname = 'payment_requests_select_own'
  ) then
    create policy "payment_requests_select_own" on payment_requests
      for select using (auth.uid() = freelancer_id);
  end if;
end;
$$;

-- Defense in depth: even if a write policy is re-added by mistake later,
-- the client roles have no table privilege to write with. The service role
-- bypasses both RLS and these grants.
revoke insert, update, delete, truncate on payment_requests from anon, authenticated;

-- escrow_events is an append-only, server-only audit log (no policies since
-- 0001); make that explicit at the privilege level too.
revoke insert, update, delete, truncate on escrow_events from anon, authenticated;
