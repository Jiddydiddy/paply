import { createServiceClient } from "@/lib/supabase/server";
import { sendEmployeeInviteEmail } from "@/lib/resend";
import crypto from "crypto";

export interface InviteEmployeeResult {
  ok: boolean;
  emailSent?: boolean;
  inviteUrl?: string;
  error?: string;
}

/**
 * Generates a Supabase magic link for an employee and emails it via Resend.
 * Creates the auth.users row on first call, or reuses the existing one on
 * subsequent calls. Updates employees.invited_at after a successful link
 * generation, even if the email fails to send.
 *
 * Safe to call repeatedly — acts as both invite and resend.
 */
export async function inviteEmployee(employeeId: string): Promise<InviteEmployeeResult> {
  const service = createServiceClient();

  const { data: emp } = await service
    .from("employees")
    .select("id, first_name, last_name, email, auth_user_id, organisation_id")
    .eq("id", employeeId)
    .single();

  if (!emp) return { ok: false, error: "Employee not found." };

  const { data: org } = await service
    .from("organisations")
    .select("name")
    .eq("id", emp.organisation_id)
    .single();

  const orgName = (org?.name as string) ?? "Your employer";

  // Ensure auth user exists
  let authUserId = emp.auth_user_id as string | null;
  if (!authUserId) {
    const randomPassword = crypto.randomBytes(24).toString("base64");
    const { data: createData, error: createErr } =
      await service.auth.admin.createUser({
        email: emp.email as string,
        password: randomPassword,
        email_confirm: true,
        app_metadata: {
          role: "employee",
          employee_id: emp.id,
          organisation_id: emp.organisation_id,
        },
      });

    if (createErr && !/already|exists/i.test(createErr.message)) {
      return { ok: false, error: createErr.message };
    }

    authUserId = createData?.user?.id ?? null;

    if (!authUserId) {
      // Fallback: look up existing user via admin REST
      try {
        const r = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users?email=${encodeURIComponent(emp.email as string)}`,
          {
            headers: {
              apikey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
              Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
            },
          }
        );
        const j = await r.json();
        authUserId = j?.users?.[0]?.id ?? null;
      } catch {
        // ignore
      }
    }

    if (authUserId) {
      await service
        .from("employees")
        .update({ auth_user_id: authUserId })
        .eq("id", emp.id);
    }
  } else {
    await service.auth.admin.updateUserById(authUserId, {
      app_metadata: {
        role: "employee",
        employee_id: emp.id,
        organisation_id: emp.organisation_id,
      },
    });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io";
  const redirectTo = `${appUrl}/employee`;

  const { data: linkData, error: linkErr } =
    await service.auth.admin.generateLink({
      type: "magiclink",
      email: emp.email as string,
      options: { redirectTo },
    });

  if (linkErr || !linkData?.properties?.action_link) {
    return { ok: false, error: linkErr?.message ?? "Failed to generate magic link." };
  }

  const magicLink = linkData.properties.action_link as string;

  let emailSent = false;
  try {
    await sendEmployeeInviteEmail(
      emp.email as string,
      emp.first_name as string,
      orgName,
      magicLink
    );
    emailSent = true;
  } catch (emailErr) {
    console.warn("[inviteEmployee] Resend failed:", emailErr);
  }

  await service
    .from("employees")
    .update({
      invited_at: new Date().toISOString(),
      invite_status: "invited",
    })
    .eq("id", emp.id);

  return { ok: true, emailSent, inviteUrl: magicLink };
}
