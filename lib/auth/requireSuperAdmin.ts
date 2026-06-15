import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_EMAILS = [
  "jack.dewhur@gmail.com",
  "jack@paply.co.uk",
  "jack@paply.io",
];

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && ADMIN_EMAILS.includes(email);
}

export async function requireSuperAdmin(): Promise<
  { ok: true; user: { id: string; email: string } } | { ok: false; response: NextResponse }
> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, response: NextResponse.json({ error: "Unauthorised." }, { status: 401 }) };
  }
  if (!isAdminEmail(user.email)) {
    return { ok: false, response: NextResponse.json({ error: "Forbidden." }, { status: 403 }) };
  }
  return { ok: true, user: { id: user.id, email: user.email! } };
}
