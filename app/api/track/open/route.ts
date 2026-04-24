import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// GET /api/track/open?id=xxx
// Returns a 1x1 transparent pixel and logs the open.
// Embedded in outreach emails as <img src="https://paply.io/api/track/open?id=xxx" />
export async function GET(request: NextRequest) {
  const pixelId = request.nextUrl.searchParams.get("id");

  if (pixelId) {
    try {
      const supabase = createAdminClient();
      const { data: existing } = await supabase
        .from("email_tracking")
        .select("id, opened_count")
        .eq("tracking_pixel_id", pixelId)
        .maybeSingle();

      if (existing) {
        const isFirstOpen = !existing.opened_count || existing.opened_count === 0;
        await supabase
          .from("email_tracking")
          .update({
            opened_count: (existing.opened_count ?? 0) + 1,
            ...(isFirstOpen ? { opened_at: new Date().toISOString(), status: "opened" } : {}),
          })
          .eq("id", existing.id);
      }
    } catch {
      // Never fail — always return the pixel
    }
  }

  // 1x1 transparent GIF
  const pixel = Buffer.from(
    "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    "base64"
  );

  return new NextResponse(pixel, {
    status: 200,
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
