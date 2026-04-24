import { NextRequest, NextResponse } from "next/server";
import { resend } from "@/lib/resend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = (body.name as string) ?? "";
    const email = (body.email as string) ?? "";
    const role = (body.role as string) ?? "Not specified";
    const message = (body.message as string) ?? "";

    if (!email || !name) {
      return NextResponse.json({ error: "Name and email required." }, { status: 400 });
    }

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "noreply@paply.io",
      to: "jack@paply.io",
      subject: `Career application: ${name} — ${role}`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
          <h2 style="color:#FF4D3D;margin-bottom:16px;">New career application</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Name</td><td style="padding:6px 0;font-weight:600;">${name}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Email</td><td style="padding:6px 0;">${email}</td></tr>
            <tr><td style="padding:6px 12px 6px 0;color:#666;">Role</td><td style="padding:6px 0;">${role}</td></tr>
          </table>
          ${message ? `<hr style="border:none;border-top:1px solid #eee;margin:16px 0;" /><p style="font-size:14px;line-height:1.6;">${message.replace(/\n/g, "<br/>")}</p>` : ""}
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[careers/apply] error:", err);
    return NextResponse.json({ error: "Failed to send." }, { status: 500 });
  }
}
