import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

// POST /api/admin/outreach/upload
// Body: { leads: [{email, first_name, last_name, company_name, headcount, industry, avg_salary}], campaign_id? }
// Adds leads to Supabase + Smartlead campaign
export async function POST(request: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const smartleadKey = process.env.SMARTLEAD_API_KEY;
    if (!smartleadKey) {
      return NextResponse.json({ error: "SMARTLEAD_API_KEY not configured." }, { status: 500 });
    }

    const body = await request.json().catch(() => ({}));
    const leads = body.leads as Array<{
      email: string;
      first_name?: string;
      last_name?: string;
      company_name?: string;
      headcount?: string;
      industry?: string;
      avg_salary?: string;
      phone?: string;
      role?: string;
    }>;
    const campaignId = (body.campaign_id as string) ?? "3228478";

    if (!leads?.length) {
      return NextResponse.json({ error: "No leads provided." }, { status: 400 });
    }

    const supabase = createAdminClient();
    let added = 0;
    let smartleadAdded = 0;
    const errors: string[] = [];

    for (const lead of leads) {
      if (!lead.email) continue;
      const email = lead.email.trim().toLowerCase();
      const companySlug = (lead.company_name ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      // 1. Add to Supabase leads
      try {
        await supabase.from("leads").insert({
          email,
          company_name: lead.company_name ?? null,
          headcount: lead.headcount ?? null,
          role: lead.role ?? null,
          industry: lead.industry ?? null,
          phone: lead.phone ?? null,
          source: "clay_import",
          funnel_stage: "new",
          pipeline_stage: "new",
          utm_source: "smartlead",
          utm_campaign: `hospitality_a`,
        });
        added++;
      } catch {
        // Duplicate — continue
      }

      // 2. Add to Smartlead campaign
      try {
        const res = await fetch(
          `https://server.smartlead.ai/api/v1/campaigns/${campaignId}/leads?api_key=${smartleadKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lead_list: [
                {
                  email,
                  first_name: lead.first_name ?? "",
                  last_name: lead.last_name ?? "",
                  company_name: lead.company_name ?? "",
                  custom_fields: {
                    custom1: lead.headcount ?? "20",
                    custom2: companySlug || "your-company",
                    custom3: lead.avg_salary ?? "30000",
                  },
                },
              ],
            }),
          }
        );
        const data = await res.json();
        if (data.ok || data.upload_count) smartleadAdded++;
      } catch (err) {
        errors.push(`Smartlead error for ${email}: ${err instanceof Error ? err.message : "unknown"}`);
      }
    }

    return NextResponse.json({
      success: true,
      supabase_added: added,
      smartlead_added: smartleadAdded,
      total: leads.length,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    console.error("[outreach/upload] error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
