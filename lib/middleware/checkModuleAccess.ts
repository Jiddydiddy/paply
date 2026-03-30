import { createServiceClient } from "@/lib/supabase/server";

/**
 * Check whether a given module is active for an organisation.
 * Used to gate module-specific routes and UI.
 */
export async function checkModuleAccess(
  organisationId: string,
  moduleName: string
): Promise<boolean> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("organisation_modules")
    .select("organisation_id, modules!inner(name)")
    .eq("organisation_id", organisationId)
    .eq("modules.name", moduleName)
    .single();

  if (error || !data) return false;
  return true;
}

/**
 * Get all active module names for an organisation.
 */
export async function getActiveModules(
  organisationId: string
): Promise<string[]> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("organisation_modules")
    .select("modules!inner(name)")
    .eq("organisation_id", organisationId);

  if (error || !data) return [];
  return data.map((row: { modules: { name: string } | { name: string }[] }) => {
    const mod = Array.isArray(row.modules) ? row.modules[0] : row.modules;
    return mod.name;
  });
}
