import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

type CookieToSet = { name: string; value: string; options?: object };

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic =
    pathname === "/" ||
    pathname === "/signup" ||
    pathname === "/login" ||
    pathname === "/waitlist" ||
    pathname === "/careers" ||
    pathname.startsWith("/for/") ||
    pathname.startsWith("/api/careers/") ||
    pathname.startsWith("/api/track/") ||
    pathname.startsWith("/intelligence") ||
    pathname.startsWith("/accountants") ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/security") ||
    pathname.startsWith("/about") ||
    pathname.startsWith("/blog") ||
    pathname.startsWith("/invite/") ||
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/api/invite/") ||
    pathname.startsWith("/api/leads/") ||
    pathname.startsWith("/api/stripe/webhooks") ||
    pathname.startsWith("/api/mcp") ||
    pathname.startsWith("/prep/");

  // If Supabase env vars are missing, skip auth check rather than crashing
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  try {
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options as never)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user && !isPublic) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    if (user && (pathname === "/login" || pathname === "/signup")) {
      const role = user.app_metadata?.role;
      const dest = role === "employee" ? "/employee" : "/choose";
      return NextResponse.redirect(new URL(dest, request.url));
    }

    // Employees can only access /employee, not the admin app
    if (user && user.app_metadata?.role === "employee" && !pathname.startsWith("/employee") && !pathname.startsWith("/api/")) {
      return NextResponse.redirect(new URL("/employee", request.url));
    }

    return supabaseResponse;
  } catch (err) {
    console.error("[middleware] error:", err);
    // On error, allow public paths through and redirect protected paths to login
    if (isPublic) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|html|ico|xml|txt|json|webmanifest)$).*)",
  ],
};
