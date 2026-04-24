import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// GET /api/track/click?id=xxx&url=https://...
// Logs the click then redirects to the target URL.
// Used for CTA links in outreach emails.
export async function GET(request: NextRequest) {
  const pixelId = request.nextUrl.searchParams.get("id");
  const targetUrl = request.nextUrl.searchParams.get("url") ?? "https://paply.io/waitlist";

  if (pixelId) {
    try {
      const supabase = createAdminClient();
      await supabase
        .from("email_tracking")
        .update({
          clicked_at: new Date().toISOString(),
          status: "clicked",
        })
        .eq("tracking_pixel_id", pixelId);
    } catch {
      // Never fail
    }
  }

  return NextResponse.redirect(targetUrl);
}
