-- Tiger Club: one-shot health check. Run in the Supabase SQL Editor for
-- the project the site uses (kurjrfgfymsfkaaarzoa). Read-only: changes
-- nothing. Every row should say OK; anything else names what's missing.

with checks(area, item, ok) as (
  values
  -- Membership (sign up, profile, photo)
  ('membership', 'members table',              to_regclass('public.members') is not null),
  ('membership', 'members.instagram column',   exists (select 1 from information_schema.columns where table_schema='public' and table_name='members' and column_name='instagram')),
  ('membership', 'members.avatar_url column',  exists (select 1 from information_schema.columns where table_schema='public' and table_name='members' and column_name='avatar_url')),
  ('membership', 'new-user trigger on auth.users', exists (select 1 from pg_trigger where tgrelid='auth.users'::regclass and not tgisinternal)),
  ('membership', 'avatars photo bucket',       exists (select 1 from storage.buckets where id='avatars')),
  ('membership', 'avatars bucket is public',   coalesce((select public from storage.buckets where id='avatars'), false)),
  ('membership', 'avatar upload policy',       exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and cmd in ('INSERT','ALL'))),

  -- Saved events + RSVPs
  ('events', 'saved_events table',             to_regclass('public.saved_events') is not null),
  ('events', 'rsvps table',                    to_regclass('public.rsvps') is not null),
  ('events', 'rsvp_event function',            exists (select 1 from pg_proc where proname='rsvp_event')),
  ('events', 'rsvp_counts function',           exists (select 1 from pg_proc where proname='rsvp_counts')),

  -- Day-before RSVP report email
  ('reports', 'event_schedule table',          to_regclass('public.event_schedule') is not null),
  ('reports', 'send_event_reports function',   exists (select 1 from pg_proc where proname='send_event_reports')),
  ('reports', 'daily cron job scheduled',      exists (select 1 from pg_extension where extname='pg_cron')
                                               and exists (select 1 from cron.job where jobname='tiger-club-event-reports')),
  ('reports', 'Resend key in Vault',           exists (select 1 from vault.secrets where name='resend_api_key')),
  ('reports', 'report email in Vault',         exists (select 1 from vault.secrets where name='report_email')),
  ('reports', 'Tea & Tiny Notes scheduled',    exists (select 1 from information_schema.tables where table_name='event_schedule')
                                               and (select count(*) from public.event_schedule where event_id='tea-and-tiny-notes') > 0),
  ('reports', 'Matcha & Mosaics scheduled',    exists (select 1 from information_schema.tables where table_name='event_schedule')
                                               and (select count(*) from public.event_schedule where event_id='matcha-and-mosaics') > 0),

  -- Forms
  ('forms', 'newsletter_signups table',        to_regclass('public.newsletter_signups') is not null),
  ('forms', 'work_with_us_submissions table',  to_regclass('public.work_with_us_submissions') is not null),
  ('forms', 'Work With Us email trigger',      exists (select 1 from pg_trigger where tgname='work_with_us_notify'))
)
select area, item, case when ok then 'OK' else 'MISSING' end as status
from checks
order by ok, area, item;
