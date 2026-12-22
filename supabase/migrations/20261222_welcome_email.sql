-- Tiger Club: welcome email to every new member, sent through Resend.
-- Run once in the Supabase SQL Editor (project kurjrfgfymsfkaaarzoa).
-- Safe to run again.
--
-- Fires when handle_new_user() creates the member row, so it goes out
-- the moment someone joins. Uses the resend_api_key Vault secret (the
-- same one as the Work With Us alert). If the email can't be sent, the
-- account is still created: mail trouble never blocks a signup.

create extension if not exists pg_net;

create or replace function public.send_welcome_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key   text;
  v_first text := coalesce(nullif(trim(new.first_name), ''), 'there');
begin
  if new.email is null then
    return new;
  end if;
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'resend_api_key';
  if v_key is null then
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
      'to', jsonb_build_array(new.email),
      'subject', 'Welcome to Tiger Club',
      'html', format(
        '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#15130E;max-width:520px">'
        || '<p>Hi %s,</p>'
        || '<p>You''re in. Your Tiger Club account is ready.</p>'
        || '<p>Save experiences, RSVP right on the site, and we''ll remind you before things happen.</p>'
        || '<p><a href="https://atigerclub.com/experiences" style="display:inline-block;background:#E0521C;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">See what''s coming up</a></p>'
        || '<p>Your club page: <a href="https://atigerclub.com/member">atigerclub.com/member</a></p>'
        || '<p>See you out there,<br>Tiger Club</p>'
        || '</div>',
        replace(replace(v_first, '<', ''), '>', '')),
      'text', format(
        E'Hi %s,\n\nYou''re in. Your Tiger Club account is ready.\n\nSee what''s coming up: https://atigerclub.com/experiences\nYour club page: https://atigerclub.com/member\n\nSee you out there,\nTiger Club',
        v_first)
    )
  );
  return new;
exception when others then
  return new;
end;
$$;

drop trigger if exists members_welcome_email on public.members;
create trigger members_welcome_email
  after insert on public.members
  for each row execute function public.send_welcome_email();
