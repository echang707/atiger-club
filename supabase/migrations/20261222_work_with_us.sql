-- Tiger Club: Work With Us form table + email alert on every submission.
-- Run once in the Supabase SQL Editor for the project the site uses
-- (kurjrfgfymsfkaaarzoa). Safe to run again.
--
-- The email uses the same two Vault secrets as the day-before RSVP
-- report (20261125_event_reports.sql): resend_api_key and report_email.

create extension if not exists pg_net;

create table if not exists public.work_with_us_submissions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 200),
  email       text not null check (char_length(email) between 3 and 320),
  city        text check (char_length(city) <= 100),
  idea        text not null check (char_length(idea) between 1 and 500),
  details     text not null check (char_length(details) between 1 and 5000)
);

alter table public.work_with_us_submissions enable row level security;

drop policy if exists "anyone can submit" on public.work_with_us_submissions;
create policy "anyone can submit" on public.work_with_us_submissions
  for insert to anon, authenticated with check (true);

grant insert on public.work_with_us_submissions to anon, authenticated;

-- Email the team about each new submission. Reply-To is the person who
-- submitted, so hitting Reply answers them directly. If the email can't
-- be sent, the submission is still saved: a mail problem never makes the
-- form fail for the visitor.
create or replace function public.notify_work_with_us()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_to  text;
begin
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'resend_api_key';
  select decrypted_secret into v_to  from vault.decrypted_secrets where name = 'report_email';
  if v_key is null or v_to is null then
    return new;
  end if;

  perform net.http_post(
    url     := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || v_key,
      'Content-Type', 'application/json'
    ),
    body    := jsonb_build_object(
      'from', 'Tiger Club <noreply@atigerclub.com>',
      'to', jsonb_build_array(v_to),
      'reply_to', new.email,
      'subject', format('Work With Us: %s (%s)', new.name, new.idea),
      'text', format(
        E'New Work With Us inquiry\n\nName: %s\nEmail: %s\nCity: %s\nInterested in: %s\n\n%s\n\nReply to this email to answer them directly.',
        new.name, new.email, coalesce(new.city, '-'), new.idea, new.details)
    )
  );
  return new;
exception when others then
  return new;
end;
$$;

drop trigger if exists work_with_us_notify on public.work_with_us_submissions;
create trigger work_with_us_notify
  after insert on public.work_with_us_submissions
  for each row execute function public.notify_work_with_us();

notify pgrst, 'reload schema';
