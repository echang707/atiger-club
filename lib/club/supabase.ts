/* ---------------------------------------------------------------------
   The Supabase adapter — the one file that knows which database we use.

   ARCHITECTURE NOTE, because this is the decision worth understanding:

   Auth runs entirely in the BROWSER. There are no API routes, no server
   actions, no middleware and no auth cookies. Two reasons.

   First, this site is 100% static today. Adding server-rendered auth
   would turn every page dynamic on Cloudflare's Workers runtime — a
   large change in deploy behaviour, and the riskiest part of the whole
   feature, bought for a page whose content is already private-by-nature.

   Second, and more importantly: the security boundary is row-level
   security in Postgres, NOT the app. The policies in the setup SQL mean
   a member can only ever read their own row, enforced by the database
   against the anon key. Server-side rendering would not add protection,
   because the browser client is subject to exactly the same policies.
   That is also why the anon key is safe in the client bundle — it is
   designed to be public, and is worthless without a session.

   The trade-off is real and worth stating: /member renders a brief
   loading state instead of arriving pre-rendered, and there is no
   server-side redirect for signed-out visitors. For a member dashboard
   that is the normal, accepted shape.

   If native checkout later needs a trusted server (it will — Stripe
   webhooks and price verification cannot be client-side), that arrives
   as new server routes alongside this, and this file does not change.
   --------------------------------------------------------------------- */

import {
  createClient,
  type SupabaseClient,
  type User,
} from "@supabase/supabase-js";
import type { EditableProfile, Member } from "../member";
import type { MemberStatus } from "../membership";
import { MEMBER_STATUSES } from "../membership";
import type { AuthFailure, AuthResult, SignUpInput } from "./store";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/* Returns null rather than throwing when env vars are missing, so a
   misconfigured deploy degrades to "membership is unavailable" instead
   of a white screen on every page. The provider surfaces that state. */
export function supabase(): SupabaseClient | null {
  if (!URL || !ANON) return null;
  if (client) return client;
  client = createClient(URL, ANON, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // The session is read back out of the URL fragment after a
      // password-reset link, which is how /reset-password authenticates.
      detectSessionInUrl: true,
    },
  });
  return client;
}

export function isConfigured() {
  return Boolean(URL && ANON);
}

/* Rows come back as untyped JSON. Narrow the status rather than trusting
   it: a value added to the DB but not yet to the enum should degrade to
   a plain member, not crash the dashboard. */
function toMemberStatus(v: unknown): MemberStatus {
  return MEMBER_STATUSES.includes(v as MemberStatus)
    ? (v as MemberStatus)
    : "member";
}

type MemberRow = {
  id: string;
  auth_user_id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  status: string | null;
  joined_at: string;
  referral_code: string | null;
  referred_by_member_id: string | null;
  avatar_url: string | null;
  phone: string | null;
  birthday: string | null;
  city: string | null;
  dietary_notes: string | null;
  instagram: string | null;
};

function rowToMember(r: MemberRow): Member {
  return {
    id: r.id,
    authUserId: r.auth_user_id,
    firstName: r.first_name ?? "",
    lastName: r.last_name ?? "",
    email: r.email ?? "",
    status: toMemberStatus(r.status),
    joinedAt: r.joined_at,
    referralCode: r.referral_code,
    referredByMemberId: r.referred_by_member_id,
    avatarUrl: r.avatar_url,
    phone: r.phone,
    birthday: r.birthday,
    city: r.city,
    dietaryNotes: r.dietary_notes,
    instagram: r.instagram,
  };
}

/* The member row is created by a Postgres trigger on auth.users, not by
   this code — see the setup SQL. That matters: it cannot be skipped by a
   client that closes the tab mid-signup, and it cannot be forged.

   The retry loop exists because the trigger and the returning session
   race by a few milliseconds on first signup. Three quick attempts is
   enough in practice and costs nothing on the common path. */
export async function fetchMember(
  sb: SupabaseClient,
  user: User,
  attempts = 3,
): Promise<Member | null> {
  for (let i = 0; i < attempts; i++) {
    const { data, error } = await sb
      .from("members")
      .select("*")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    if (error) break;
    if (data) return rowToMember(data as MemberRow);
    if (i < attempts - 1) await new Promise((r) => setTimeout(r, 250));
  }
  return null;
}

function fail(reason: AuthFailure): AuthResult {
  return { ok: false, reason };
}

/* "User already registered" is passed through as account_exists so the
   form can send them to log in. */
function mapSignUpError(message: string): AuthFailure {
  const m = message.toLowerCase();
  // Raised when handle_new_user() throws — the auth insert is rolled
  // back with it, so no account was created.
  if (m.includes("database error")) return "member_record_failed";
  if (m.includes("password")) return "weak_password";
  if (m.includes("rate") || m.includes("too many")) return "rate_limited";
  if (m.includes("already")) return "account_exists";
  return "unavailable";
}

export async function signUp(input: SignUpInput): Promise<AuthResult> {
  const sb = supabase();
  if (!sb) return fail("unavailable");

  const { data, error } = await sb.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // Read by the handle_new_user() trigger to populate the member row.
      data: {
        first_name: input.firstName.trim(),
        last_name: input.lastName.trim(),
      },
    },
  });

  if (error) return fail(mapSignUpError(error.message));
  if (!data.user) return fail("unavailable");

  /* With email confirmation on, Supabase does not error for an address
     that already has a confirmed account. It returns a stand-in user with
     no identities and sends no email. That's the signal to say "log in". */
  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return fail("account_exists");
  }

  /* No session means the project has email confirmation switched on.
     The account is created and the trigger has run; we simply cannot
     read the members row yet, because RLS scopes it to auth.uid() and
     there is no authenticated user until they click the link.

     So do not even try to fetch — a failed read here is expected, not an
     error, and reporting it as one is what made a working signup look
     broken. */
  if (!data.session) {
    return { ok: true, member: null, needsConfirmation: true };
  }

  const member = await fetchMember(sb, data.user);
  // We have a session but still no row: the trigger really did fail.
  return member ? { ok: true, member } : fail("member_record_failed");
}

export async function signIn(
  email: string,
  password: string,
): Promise<AuthResult> {
  const sb = supabase();
  if (!sb) return fail("unavailable");

  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error || !data.user) {
    const rate = error?.message?.toLowerCase().includes("rate");
    return fail(rate ? "rate_limited" : "invalid_credentials");
  }

  const member = await fetchMember(sb, data.user);
  // Session is good but no members row exists — the trigger never ran
  // for this account. Distinct from a bad password.
  return member ? { ok: true, member } : fail("member_record_failed");
}

export async function signOut() {
  await supabase()?.auth.signOut();
}

/* Always resolves, never reports whether the address exists — same
   reasoning as signup. The UI shows one message regardless. */
export async function requestPasswordReset(email: string) {
  const sb = supabase();
  if (!sb) return;
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/reset-password`
      : undefined;
  try {
    await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  } catch {
    /* swallowed on purpose — see above */
  }
}

export async function updatePassword(password: string) {
  const sb = supabase();
  if (!sb) return { ok: false as const, reason: "unavailable" as AuthFailure };
  const { error } = await sb.auth.updateUser({ password });
  if (error) {
    const weak = error.message.toLowerCase().includes("password");
    return {
      ok: false as const,
      reason: (weak ? "weak_password" : "unavailable") as AuthFailure,
    };
  }
  return { ok: true as const };
}


/* ---------------------------------------------------------------------
   Profile editing and avatars.
   --------------------------------------------------------------------- */

/* The UPDATE policy scopes this to the member's own row, so there is no
   way to write someone else's profile even though this runs in the
   browser. Note what is NOT here: status. A member must not be able to
   promote themselves to staff by editing a form, so the column is simply
   never sent. */
export async function updateProfile(
  memberId: string,
  patch: Partial<EditableProfile>,
): Promise<{ member: Member } | { error: string }> {
  const sb = supabase();
  if (!sb) return { error: "not_configured" };

  const row: Record<string, unknown> = {};
  if (patch.firstName !== undefined) row.first_name = patch.firstName?.trim() ?? "";
  if (patch.lastName !== undefined) row.last_name = patch.lastName?.trim() ?? "";
  if (patch.phone !== undefined) row.phone = patch.phone?.trim() || null;
  if (patch.birthday !== undefined) row.birthday = patch.birthday || null;
  if (patch.city !== undefined) row.city = patch.city?.trim() || null;
  if (patch.dietaryNotes !== undefined)
    row.dietary_notes = patch.dietaryNotes?.trim() || null;
  if (patch.instagram !== undefined)
    row.instagram = patch.instagram?.trim().replace(/^@/, "") || null;

  const { data, error } = await sb
    .from("members")
    .update(row)
    .eq("id", memberId)
    .select()
    .maybeSingle();

  if (error) {
    console.error("[profile] update failed:", error.code, error.message, error.details);
    return { error: `${error.code}: ${error.message}` };
  }
  if (!data) {
    console.error("[profile] update returned no row — RLS or wrong memberId?");
    return { error: "no_row_returned" };
  }
  return { member: rowToMember(data as MemberRow) };
}

export const AVATAR_MAX_BYTES = 3 * 1024 * 1024;
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type AvatarResult =
  | { ok: true; url: string }
  | { ok: false; reason: "too_large" | "wrong_type" | "failed"; detail?: string };

/* Uploads to avatars/<authUserId>/avatar.<ext>. The per-user folder is
   what the storage policy keys on, so one member cannot overwrite
   another's picture.

   Size and type are checked here for a fast, friendly error, but that is
   convenience, not security — the bucket's own limits are what actually
   enforce it, since anything in the browser can be bypassed. */
export async function uploadAvatar(
  authUserId: string,
  file: File,
): Promise<AvatarResult> {
  const sb = supabase();
  if (!sb) return { ok: false, reason: "failed" };
  if (!AVATAR_TYPES.includes(file.type)) return { ok: false, reason: "wrong_type" };
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, reason: "too_large" };

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${authUserId}/avatar.${ext}`;

  const { error } = await sb.storage
    .from("avatars")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) {
    console.error("[avatar] upload failed:", error.message, (error as { statusCode?: string }).statusCode);
    return { ok: false, reason: "failed" as const, detail: error.message };
  }

  const { data } = sb.storage.from("avatars").getPublicUrl(path);
  // Cache-bust: the path is stable across uploads (upsert), so without a
  // changing query string the browser keeps showing the old picture.
  return { ok: true, url: `${data.publicUrl}?v=${Date.now()}` };
}

export async function saveAvatarUrl(memberId: string, url: string) {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb
    .from("members")
    .update({ avatar_url: url })
    .eq("id", memberId)
    .select()
    .maybeSingle();
  return data ? rowToMember(data as MemberRow) : null;
}

/* ---------------------------------------------------------------------
   Saved events. Lightweight — just a member bookmarking an event id.
   Not the same as a Registration (which has ticket type, payment,
   attendance status) — this is just "I want this to show up in my club".
   A future migration can promote a saved event into a Registration when
   native checkout exists.
   --------------------------------------------------------------------- */

export type SavedEventRow = {
  id: string;
  member_id: string;
  event_id: string;
  saved_at: string;
};

export async function toggleSavedEvent(
  memberId: string,
  eventId: string,
): Promise<{ saved: boolean } | null> {
  const sb = supabase();
  if (!sb) return null;

  // Check whether it's already saved.
  const { data: existing } = await sb
    .from("saved_events")
    .select("id")
    .eq("member_id", memberId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (existing) {
    await sb.from("saved_events").delete().eq("id", existing.id);
    return { saved: false };
  }

  const { error } = await sb
    .from("saved_events")
    .insert({ member_id: memberId, event_id: eventId });
  return error ? null : { saved: true };
}

export async function getSavedEventIds(memberId: string): Promise<string[]> {
  const sb = supabase();
  if (!sb) return [];
  const { data } = await sb
    .from("saved_events")
    .select("event_id")
    .eq("member_id", memberId);
  return (data ?? []).map((r: { event_id: string }) => r.event_id);
}

/* ---------------------------------------------------------------------
   Native RSVPs (see supabase/migrations/20261125_rsvps.sql).
   --------------------------------------------------------------------- */

export type RsvpOutcome = "going" | "already" | "full" | "error";

/* Capacity is checked inside the database (rsvp_event), not here, so two
   people racing for the last spot cannot both get it. */
export async function rsvpToEvent(
  eventId: string,
  capacity: number | null,
): Promise<RsvpOutcome> {
  const sb = supabase();
  if (!sb) return "error";
  const { data, error } = await sb.rpc("rsvp_event", {
    p_event_id: eventId,
    p_capacity: capacity,
  });
  if (error || typeof data !== "string") {
    console.error("[rsvp] failed:", error?.message);
    return "error";
  }
  return data as RsvpOutcome;
}

export async function cancelRsvp(memberId: string, eventId: string): Promise<boolean> {
  const sb = supabase();
  if (!sb) return false;
  const { error } = await sb
    .from("rsvps")
    .update({ status: "cancelled" })
    .eq("member_id", memberId)
    .eq("event_id", eventId);
  return !error;
}

export async function getMyRsvpEventIds(memberId: string): Promise<string[]> {
  const sb = supabase();
  if (!sb) return [];
  const { data } = await sb
    .from("rsvps")
    .select("event_id")
    .eq("member_id", memberId)
    .eq("status", "going");
  return (data ?? []).map((r: { event_id: string }) => r.event_id);
}

/* Counts only, safe for signed-out visitors. */
export async function getRsvpCounts(eventIds: string[]): Promise<Record<string, number>> {
  const sb = supabase();
  if (!sb) return {};
  const { data, error } = await sb.rpc("rsvp_counts", { event_ids: eventIds });
  if (error || !data) return {};
  return Object.fromEntries(
    (data as { event_id: string; going: number }[]).map((r) => [r.event_id, Number(r.going)]),
  );
}
