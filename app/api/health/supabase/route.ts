import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/**
 * Development-only check that env vars load and the anon client can talk to Supabase.
 * In production, returns 404 so the endpoint is not exposed.
 */
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { ok: false, message: "Not available" },
      { status: 404 }
    );
  }

  try {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.auth.getSession();
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }
    return NextResponse.json({
      ok: true,
      message: "Supabase client initialized; auth session endpoint is reachable",
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
