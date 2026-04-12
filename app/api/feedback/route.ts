import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { resend } from "@/lib/resend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const message = (body.message as string | undefined)?.trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const category = (body.category as string | undefined) ?? "feedback";
    const pageUrl = (body.page_url as string | undefined) ?? null;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const service = createServiceClient();
    const { error } = await service.from("feedback").insert({
      organisation_id: user?.app_metadata?.organisation_id ?? null,
      user_id: user?.id ?? null,
      email: user?.email ?? (body.email as string | undefined) ?? null,
      category,
      message,
      page_url: pageUrl,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Notify you via email — best effort, don't fail the response
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "noreply@paply.io",
        to: "hello@paply.io",
        subject: `[Paply feedback] ${category} from ${user?.email ?? "anonymous"}`,
        html: `
          <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>From:</strong> ${user?.email ?? (body.email as string | undefined) ?? "anonymous"}</p>
            <p><strong>Page:</strong> ${pageUrl ?? "—"}</p>
            <hr style="border:none;border-top:1px solid #eee;margin:16px 0;" />
            <p>${message.replace(/\n/g, "<br/>")}</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.warn("[feedback] email notification failed:", emailErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/feedback] error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
