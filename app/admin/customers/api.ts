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

  // 5. Send welcome email (best effort)
  try {
    const { sendWelcomeEmail } = await import("@/lib/resend");
    await sendWelcomeEmail(data.email, data.companyName);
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
