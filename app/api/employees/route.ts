import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) {
      return NextResponse.json({ error: "No organisation." }, { status: 400 });
    }

    const { data: employees, error } = await supabase
      .from("employees")
      .select("*")
      .eq("organisation_id", orgId)
      .order("last_name");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ employees: employees ?? [] });
  } catch (err) {
    console.error("Employees fetch error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
