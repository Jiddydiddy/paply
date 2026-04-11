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
    const { date, time, note, name, email } = await request.json();

    const resend = new Resend(process.env.RESEND_API_KEY);

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeTime = escapeHtml(time);
    const safeNote = note
      ? escapeHtml(note).replace(/\n/g, "<br />")
      : "<em style='color:#aaa'>No note provided</em>";

    const formattedDate = new Date(date).toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>New call booking from ${safeName}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9f9f7; margin: 0; padding: 0; }
      .wrapper { max-width: 560px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e5e0; }
      .header { background: #FF4D3D; padding: 28px 32px; }
      .header h1 { color: #fff; margin: 0; font-size: 20px; font-weight: 700; }
      .header p { color: rgba(255,255,255,0.8); margin: 4px 0 0; font-size: 14px; }
      .body { padding: 32px; }
      .field { margin-bottom: 20px; }
      .field label { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #888; margin-bottom: 4px; }
      .field p { margin: 0; font-size: 15px; color: #1a1a1a; font-weight: 500; }
      .note-box { background: #f9f9f7; border-radius: 8px; padding: 14px 16px; font-size: 14px; color: #444; line-height: 1.6; }
      .footer { border-top: 1px solid #e5e5e0; padding: 18px 32px; font-size: 12px; color: #aaa; }
    </style>
  </head>
  <body>
    <div class="wrapper">
      <div class="header">
        <h1>New call booking</h1>
        <p>Someone wants to speak with the Paply team</p>
      </div>
      <div class="body">
        <div class="field">
          <label>Name</label>
          <p>${safeName}</p>
        </div>
        <div class="field">
          <label>Email</label>
          <p>${safeEmail}</p>
        </div>
        <div class="field">
          <label>Date</label>
          <p>${formattedDate}</p>
        </div>
        <div class="field">
          <label>Time</label>
          <p>${safeTime}</p>
        </div>
        <div class="field">
          <label>What they want to discuss</label>
          <div class="note-box">${safeNote}</div>
        </div>
      </div>
      <div class="footer">
        This booking request was submitted via the Paply app. Reply to this email to get in touch with ${safeName}.
      </div>
    </div>
  </body>
</html>
    `.trim();

    const { error } = await resend.emails.send({
      from: "Paply <onboarding@resend.dev>",
      to: ["jack.dewhur@gmail.com"],
      reply_to: email,
      subject: `New call booking from ${name}`,
      html,
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json({ success: true }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "An unexpected error occurred";
    return Response.json({ error: message }, { status: 500 });
  }
}
