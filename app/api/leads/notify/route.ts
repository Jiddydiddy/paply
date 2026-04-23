import { NextRequest, NextResponse } from "next/server";
import { resend } from "@/lib/resend";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = (body.email as string) ?? "unknown";
    const company = (body.company_name as string) ?? "—";
    const headcount = (body.headcount as string) ?? "—";
    const role = (body.role as string) ?? "—";
    const industry = (body.industry as string) ?? "—";
    const phone = (body.phone as string) ?? "—";

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "noreply@paply.io",
      to: "jack@paply.io",
      subject: `New lead: ${company} (${email})`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
          <h2 style="color:#FF4D3D;margin-bottom:16px;">New lead on Paply</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Email</td><td style="padding:6px 0;font-weight:600;">${email}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Company</td><td style="padding:6px 0;font-weight:600;">${company}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Headcount</td><td style="padding:6px 0;">${headcount}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Role</td><td style="padding:6px 0;">${role}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Industry</td><td style="padding:6px 0;">${industry}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Phone</td><td style="padding:6px 0;">${phone}</td></tr>
          </table>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0;" />
          <p style="font-size:12px;color:#999;">
            <a href="https://paply.io/admin/customers?key=paply2026" style="color:#FF4D3D;">View in admin →</a>
          </p>
        </div>
      `,
    });

    // Log activity on the lead
    try {
      const supabase = createAdminClient();
      const { data: lead } = await supabase
        .from("leads")
        .select("id")
        .eq("email", email)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (lead) {
        await supabase.from("lead_activity").insert({
          lead_id: lead.id,
          type: "lead_captured",
          detail: `New lead from ${body.source ?? "landing page"}`,
        });
      }
    } catch {
      // silent
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.warn("[leads/notify] email failed:", err);
    return NextResponse.json({ success: false });
  }
}
