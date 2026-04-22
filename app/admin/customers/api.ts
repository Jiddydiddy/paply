// Server actions for the admin customers page.
// These run server-side only — never exposed as public API routes.
"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export async function toggleModule(orgId: string, moduleName: string, enabled: boolean) {
  const supabase = createAdminClient();

  const { data: mod } = await supabase
    .from("modules")
    .select("id")
    .eq("name", moduleName)
    .single();

  if (!mod) return { error: "Module not found" };

  if (enabled) {
    // Find any user to attribute the activation to
    const { data: users } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 });
    const userId = users?.users?.[0]?.id ?? null;

    await supabase.from("organisation_modules").upsert(
      {
        organisation_id: orgId,
        module_id: mod.id,
        activated_by: userId,
      },
      { onConflict: "organisation_id,module_id" }
    );
  } else {
    await supabase
      .from("organisation_modules")
      .delete()
      .eq("organisation_id", orgId)
      .eq("module_id", mod.id);
  }

  return { success: true };
}

export async function applyModuleTemplate(
  orgId: string,
  template: "starter" | "growth" | "full" | "none"
) {
  const supabase = createAdminClient();

  const { data: allModules } = await supabase.from("modules").select("id, name");
  if (!allModules) return { error: "Failed to load modules" };

  const starterNames = ["Payroll"];
  const growthNames = [
    "Payroll", "Benefits Marketplace", "Salary Sacrifice",
    "Employee Happiness", "Discounts", "Rewards & Recognition",
    "AI Assistant", "Candidate Management", "Time Management",
  ];

  let enabledNames: string[];
  switch (template) {
    case "starter":
      enabledNames = starterNames;
      break;
    case "growth":
      enabledNames = growthNames;
      break;
    case "full":
      enabledNames = allModules.map((m) => m.name as string);
      break;
    case "none":
      enabledNames = [];
      break;
  }

  // Delete all current modules for this org
  await supabase
    .from("organisation_modules")
    .delete()
    .eq("organisation_id", orgId);

  if (enabledNames.length > 0) {
    const { data: users } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 });
    const userId = users?.users?.[0]?.id ?? null;

    const inserts = allModules
      .filter((m) => enabledNames.includes(m.name as string))
      .map((m) => ({
        organisation_id: orgId,
        module_id: m.id,
        activated_by: userId,
      }));

    if (inserts.length > 0) {
      await supabase.from("organisation_modules").insert(inserts);
    }
  }

  return { success: true, count: enabledNames.length };
}

export async function addNote(orgId: string, note: string) {
  const supabase = createAdminClient();
  await supabase.from("admin_notes").insert({
    organisation_id: orgId,
    note,
  });
  return { success: true };
}

export async function onboardCustomer(data: {
  companyName: string;
  email: string;
  plan: string;
  industry: string;
  template: "starter" | "growth" | "full";
}) {
  const supabase = createAdminClient();

  // 1. Create auth user
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: data.email,
    email_confirm: true,
    password: require("crypto").randomBytes(16).toString("hex"),
  });

  if (authError) return { error: authError.message };
  const userId = authData.user.id;

  // 2. Create organisation
  const { data: org, error: orgError } = await supabase
    .from("organisations")
    .insert({
      name: data.companyName,
      plan_tier: data.plan,
      industry: data.industry,
      onboarding_status: "signed_up",
    })
    .select("id")
    .single();

  if (orgError || !org) {
    await supabase.auth.admin.deleteUser(userId);
    return { error: orgError?.message ?? "Failed to create org" };
  }

  // 3. Link user to org
  await supabase.auth.admin.updateUserById(userId, {
    app_metadata: { organisation_id: org.id },
  });

  // 4. Apply module template
  await applyModuleTemplate(org.id, data.template);

  // 5. Generate magic link so they can log in
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io";
  let magicLink = `${appUrl}/login`;
  try {
    const { data: linkData } = await supabase.auth.admin.generateLink({
      type: "magiclink",
      email: data.email,
      options: { redirectTo: `${appUrl}/choose` },
    });
    if (linkData?.properties?.action_link) {
      magicLink = linkData.properties.action_link as string;
    }
  } catch {
    // fallback to /login
  }

  // 6. Send personal welcome email from Jack
  try {
    const { resend } = await import("@/lib/resend");
    await resend.emails.send({
      from: "Jack Dewhurst <jack@paply.io>",
      to: data.email,
      subject: `Welcome to Paply, ${data.companyName}`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F4F3EF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F3EF;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.04);">
  <tr><td style="padding:32px 32px 0;">
    <div style="display:inline-block;width:36px;height:36px;background:#FF4D3D;border-radius:9px;text-align:center;line-height:36px;">
      <span style="color:white;font-weight:800;font-size:18px;">P</span>
    </div>
  </td></tr>
  <tr><td style="padding:24px 32px 8px;">
    <h1 style="font-size:22px;font-weight:700;margin:0;color:#081B50;">Welcome to Paply</h1>
  </td></tr>
  <tr><td style="padding:8px 32px 0;">
    <p style="color:#444;font-size:15px;line-height:1.65;margin:0 0 16px;">
      Hi there,
    </p>
    <p style="color:#444;font-size:15px;line-height:1.65;margin:0 0 16px;">
      I've just set up <strong>${data.companyName}</strong> on Paply — your people platform is ready to go.
    </p>
    <p style="color:#444;font-size:15px;line-height:1.65;margin:0 0 16px;">
      Paply gives you a single view of what your people cost, whether your salaries are competitive, and where your biggest savings are. Payroll, pensions, benefits, benchmarking — all in one place.
    </p>
    <p style="color:#444;font-size:15px;line-height:1.65;margin:0 0 24px;">
      Click the button below to log in and start exploring:
    </p>
  </td></tr>
  <tr><td style="padding:0 32px 8px;" align="left">
    <a href="${magicLink}" style="display:inline-block;background:#FF4D3D;color:#ffffff;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:600;font-size:15px;">
      Open your dashboard →
    </a>
  </td></tr>
  <tr><td style="padding:24px 32px 0;">
    <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 10px;"><strong>What's waiting for you:</strong></p>
    <ul style="color:#555;font-size:14px;line-height:1.7;margin:0 0 24px;padding-left:20px;">
      <li>Your employer dashboard with payroll and cost analytics</li>
      <li>Employee portal your team can access from day one</li>
      <li>Pension tracking, salary sacrifice, and benefits marketplace</li>
      <li>Ada — your AI HR assistant for UK compliance questions</li>
    </ul>
  </td></tr>
  <tr><td style="padding:0 32px 0;">
    <p style="color:#444;font-size:15px;line-height:1.6;margin:0 0 4px;">
      I'm around if you need anything — just reply to this email.
    </p>
  </td></tr>
  <tr><td style="padding:16px 32px 32px;">
    <table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;padding-top:16px;width:100%;">
      <tr>
        <td style="vertical-align:top;padding-right:12px;">
          <div style="width:40px;height:40px;background:#FF4D3D;border-radius:10px;text-align:center;line-height:40px;">
            <span style="color:white;font-weight:800;font-size:18px;">P</span>
          </div>
        </td>
        <td style="vertical-align:top;">
          <p style="margin:0;font-size:14px;font-weight:700;color:#081B50;">Jack Dewhurst</p>
          <p style="margin:2px 0 0;font-size:12px;color:#666;">Founder & CEO, Paply <span style="background:#FF4D3D;color:white;font-size:9px;font-weight:700;padding:1px 5px;border-radius:8px;margin-left:4px;">beta</span></p>
          <p style="margin:4px 0 0;font-size:11px;color:#999;">
            <a href="mailto:jack@paply.io" style="color:#999;text-decoration:none;">jack@paply.io</a>
            &nbsp;|&nbsp;
            <a href="https://paply.io" style="color:#999;text-decoration:none;">paply.io</a>
            &nbsp;|&nbsp;
            <a href="https://calendly.com/jack-paply/paply-demo" style="color:#FF4D3D;text-decoration:none;">Book a demo</a>
          </p>
          <p style="margin:4px 0 0;font-size:10px;color:#bbb;font-style:italic;">The financial OS for your people — finally know what your team costs.</p>
        </td>
      </tr>
    </table>
  </td></tr>
  <tr><td style="padding:12px 32px 20px;border-top:1px solid #eee;">
    <p style="color:#999;font-size:11px;line-height:1.5;margin:0;">
      Paply Ltd · London, UK · <a href="https://paply.io/privacy" style="color:#999;">Privacy Policy</a>
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
      `,
    });
  } catch {
    // silent
  }

  return { success: true, orgId: org.id };
}

export async function generateMagicLink(email: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io"}/choose` },
  });
  if (error) return { error: error.message };
  return { url: data.properties.action_link };
}
