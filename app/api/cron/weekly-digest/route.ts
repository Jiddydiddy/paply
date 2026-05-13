import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resend } from "@/lib/resend";

// GET /api/cron/weekly-digest
// Called every Monday morning via Vercel Cron.
// Sends each employee with an auth account a personalised weekly digest.
// Protected by CRON_SECRET — Vercel Cron sends it as `Authorization: Bearer <secret>`.
export async function GET(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  if (!expected) {
    return NextResponse.json({ error: "CRON_SECRET not configured." }, { status: 500 });
  }
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  const supabase = createAdminClient();

  // Get all employees who have an auth account (meaning they've been invited)
  const { data: employees } = await supabase
    .from("employees")
    .select(
      "id, first_name, email, gross_salary, employee_pension_pct, employer_pension_pct, financial_health_score, organisation_id, auth_user_id, status"
    )
    .not("auth_user_id", "is", null)
    .neq("status", "inactive");

  if (!employees || employees.length === 0) {
    return NextResponse.json({ sent: 0, message: "No employees with accounts." });
  }

  // Get org names + paydays
  const orgIds = Array.from(new Set(employees.map((e) => e.organisation_id as string)));
  const { data: orgs } = await supabase
    .from("organisations")
    .select("id, name, payday")
    .in("id", orgIds);

  const orgMap = new Map<string, { name: string; payday: number }>();
  for (const o of orgs ?? []) {
    orgMap.set(o.id as string, {
      name: (o.name as string) ?? "",
      payday: (o.payday as number | null) ?? 28,
    });
  }

  // Get recent company updates (last 7 days) per org
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: updates } = await supabase
    .from("company_updates")
    .select("id, title, organisation_id")
    .gte("created_at", sevenDaysAgo);

  const updatesByOrg = new Map<string, number>();
  for (const u of updates ?? []) {
    const oid = u.organisation_id as string;
    updatesByOrg.set(oid, (updatesByOrg.get(oid) ?? 0) + 1);
  }

  // Calculate next payday
  const now = new Date();
  function nextPayday(payday: number): string {
    const safe = Math.max(1, Math.min(31, payday));
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), safe);
    if (thisMonth.getMonth() !== now.getMonth()) thisMonth.setDate(0);
    const next = now <= thisMonth
      ? thisMonth
      : new Date(now.getFullYear(), now.getMonth() + 1, safe);
    return next.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io";
  let sent = 0;
  const errors: string[] = [];

  for (const emp of employees) {
    const org = orgMap.get(emp.organisation_id as string);
    if (!org) continue;

    const gross = Number(emp.gross_salary ?? 0);
    const monthly = gross / 12;
    const empPct = Number(emp.employee_pension_pct ?? 0);
    const erPct = Number(emp.employer_pension_pct ?? 0);
    const pensionMonthly = (gross * (empPct + erPct)) / 100 / 12;
    const healthScore = (emp.financial_health_score as number | null) ?? 0;
    const payDate = nextPayday(org.payday);
    const newUpdates = updatesByOrg.get(emp.organisation_id as string) ?? 0;

    const scoreColor = healthScore >= 60 ? "#00E27A" : healthScore >= 40 ? "#FF9500" : "#FF4D3D";
    const scoreLabel = healthScore >= 60 ? "On track" : healthScore >= 40 ? "Room to improve" : "Needs attention";

    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "noreply@paply.io",
        to: emp.email as string,
        subject: `Your week at ${org.name} — Paply digest`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F4F3EF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F3EF;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.04);">
  <tr><td style="padding:28px 28px 0;">
    <div style="display:inline-block;width:32px;height:32px;background:#FF4D3D;border-radius:8px;text-align:center;line-height:32px;">
      <span style="color:white;font-weight:800;font-size:14px;">P</span>
    </div>
  </td></tr>
  <tr><td style="padding:20px 28px 8px;">
    <h1 style="font-size:20px;font-weight:700;margin:0;color:#081B50;">
      Good morning, ${emp.first_name} 👋
    </h1>
    <p style="font-size:13px;color:#666;margin:6px 0 0;">Here's your week at ${org.name}</p>
  </td></tr>
  <tr><td style="padding:16px 28px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eee;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:16px;text-align:center;width:50%;border-right:1px solid #eee;border-bottom:1px solid #eee;">
          <p style="font-size:10px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 4px;">Next payday</p>
          <p style="font-size:16px;font-weight:700;color:#081B50;margin:0;">${payDate}</p>
        </td>
        <td style="padding:16px;text-align:center;width:50%;border-bottom:1px solid #eee;">
          <p style="font-size:10px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 4px;">Estimated payout</p>
          <p style="font-size:16px;font-weight:700;color:#081B50;margin:0;">£${Math.round(monthly).toLocaleString()}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px;text-align:center;width:50%;border-right:1px solid #eee;">
          <p style="font-size:10px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 4px;">Pension going in</p>
          <p style="font-size:16px;font-weight:700;color:#081B50;margin:0;">£${Math.round(pensionMonthly)}/mo</p>
        </td>
        <td style="padding:16px;text-align:center;width:50%;">
          <p style="font-size:10px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 4px;">Financial health</p>
          <p style="font-size:16px;font-weight:700;margin:0;color:${scoreColor};">${healthScore}/80 ${scoreLabel}</p>
        </td>
      </tr>
    </table>
  </td></tr>
  ${newUpdates > 0 ? `
  <tr><td style="padding:16px 28px 0;">
    <div style="background:#F0F9FF;border:1px solid #D0E8FF;border-radius:10px;padding:12px 16px;">
      <p style="font-size:13px;color:#081B50;margin:0;">
        📢 <strong>${newUpdates} new company update${newUpdates > 1 ? "s" : ""}</strong> this week
      </p>
    </div>
  </td></tr>` : ""}
  <tr><td style="padding:20px 28px 8px;" align="center">
    <a href="${appUrl}/employee" style="display:inline-block;background:#FF4D3D;color:#ffffff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;">
      Open My Paply
    </a>
  </td></tr>
  <tr><td style="padding:16px 28px 24px;">
    <p style="font-size:11px;color:#999;text-align:center;margin:0;">
      Sent by Paply on behalf of ${org.name} ·
      <a href="${appUrl}/privacy" style="color:#999;">Privacy</a>
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
        `,
      });
      sent++;
    } catch (err) {
      errors.push(`${emp.email}: ${err instanceof Error ? err.message : "unknown"}`);
    }
  }

  return NextResponse.json({
    sent,
    total: employees.length,
    errors: errors.length > 0 ? errors : undefined,
  });
}
