import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resend } from "@/lib/resend";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json().catch(() => ({}));
    const leadId = body.lead_id as string | undefined;
    const to = body.to as string | undefined;
    const subject = body.subject as string | undefined;
    const message = body.message as string | undefined;

    if (!leadId || !to || !subject || !message) {
      return NextResponse.json({ error: "lead_id, to, subject, message required." }, { status: 400 });
    }

    // Create tracking pixel
    const pixelId = crypto.randomBytes(16).toString("hex");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io";
    const trackingPixel = `<img src="${appUrl}/api/track/open?id=${pixelId}" width="1" height="1" style="display:none" />`;

    await resend.emails.send({
      from: "Jack Dewhurst <jack@paply.io>",
      to,
      subject,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
          ${message.replace(/\n/g, "<br/>")}
          <br/><br/>
          <table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;padding-top:12px;">
            <tr>
              <td style="vertical-align:top;padding-right:10px;">
                <div style="width:32px;height:32px;background:#FF4D3D;border-radius:8px;text-align:center;line-height:32px;">
                  <span style="color:white;font-weight:800;font-size:14px;">P</span>
                </div>
              </td>
              <td style="vertical-align:top;">
                <p style="margin:0;font-size:13px;font-weight:700;color:#081B50;">Jack Dewhurst</p>
                <p style="margin:2px 0 0;font-size:11px;color:#666;">Founder & CEO, Paply</p>
                <p style="margin:3px 0 0;font-size:10px;color:#999;">
                  <a href="mailto:jack@paply.io" style="color:#999;text-decoration:none;">jack@paply.io</a>
                  &nbsp;|&nbsp;
                  <a href="https://paply.io" style="color:#999;text-decoration:none;">paply.io</a>
                  &nbsp;|&nbsp;
                  <a href="https://calendly.com/jack-paply/paply-demo" style="color:#FF4D3D;text-decoration:none;">Book a demo</a>
                </p>
              </td>
            </tr>
          </table>
          ${trackingPixel}
        </div>
      `,
    });

    // Log activity + email tracking
    const supabase = createAdminClient();
    await Promise.all([
      supabase.from("lead_activity").insert({
        lead_id: leadId,
        type: "email_sent",
        detail: message.slice(0, 200),
        email_subject: subject,
        email_to: to,
      }),
      supabase.from("email_tracking").insert({
        lead_id: leadId,
        subject,
        to_email: to,
        tracking_pixel_id: pixelId,
        status: "sent",
      }),
      supabase.from("leads").update({
        last_contacted_at: new Date().toISOString(),
      }).eq("id", leadId),
    ]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[leads/email] error:", err);
    const msg = err instanceof Error ? err.message : "Failed to send.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
