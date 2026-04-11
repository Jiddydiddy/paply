import { Resend } from "resend";
import { NextRequest } from "next/server";

function escapeHtml(str: unknown): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export async function POST(request: NextRequest) {
  try {
    const { reason, urgency, consultType, timeSlot } = await request.json();

    const safeReason = escapeHtml(reason);
    const safeUrgency = escapeHtml(urgency);
    const safeConsultType = escapeHtml(consultType);
    const safeTimeSlot = timeSlot ? escapeHtml(timeSlot) : "Not specified";

    const resend = new Resend(process.env.RESEND_API_KEY);

    const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>New Virtual GP Request</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9f9f7; margin: 0; padding: 0; }
      .wrapper { max-width: 560px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e5e0; }
      .header { background: #00E27A; padding: 28px 32px; }
      .header h1 { color: #0F1318; margin: 0; font-size: 20px; font-weight: 700; }
      .header p { color: rgba(15,19,24,0.7); margin: 4px 0 0; font-size: 14px; }
      .body { padding: 32px; }
      .field { margin-bottom: 20px; }
      .field label { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #888; margin-bottom: 4px; }
      .field p { margin: 0; font-size: 15px; color: #1a1a1a; font-weight: 500; }
      .footer { border-top: 1px solid #e5e5e0; padding: 18px 32px; font-size: 12px; color: #aaa; }
    </style>
  </head>
  <body>
    <div class="wrapper">
      <div class="header">
        <h1>🩺 New Virtual GP Request</h1>
        <p>An employee has requested a GP consultation via Paply</p>
      </div>
      <div class="body">
        <div class="field">
          <label>Reason</label>
          <p>${safeReason}</p>
        </div>
        <div class="field">
          <label>Urgency</label>
          <p>${safeUrgency}</p>
        </div>
        <div class="field">
          <label>Consultation type</label>
          <p>${safeConsultType}</p>
        </div>
        <div class="field">
          <label>Preferred time slot</label>
          <p>${safeTimeSlot}</p>
        </div>
      </div>
      <div class="footer">
        Please arrange this consultation and confirm with the employee within 2 hours. Submitted via the Paply Virtual GP feature.
      </div>
    </div>
  </body>
</html>
    `.trim();

    const { error } = await resend.emails.send({
      from: "Paply <onboarding@resend.dev>",
      to: ["jack.dewhur@gmail.com"],
      subject: `Virtual GP Request — ${reason} (${urgency})`,
      html,
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return Response.json({ error: message }, { status: 500 });
  }
}
