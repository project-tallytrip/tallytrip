import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabase.from("trips").select("id,name,currency,start_date,end_date,invite_code,created_at").order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ trips: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load trips" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    if (typeof body.name !== "string" || !body.name.trim()) return NextResponse.json({ error: "Trip name is required" }, { status: 400 });
    const { data, error } = await supabase.from("trips").insert({
      name: body.name.trim(),
      currency: typeof body.currency === "string" ? body.currency.toUpperCase() : "EUR",
      start_date: body.startDate || null,
      end_date: body.endDate || null,
      created_by: user.id,
    }).select().single();
    if (error) throw error;
    return NextResponse.json({ trip: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create trip" }, { status: 500 });
  }
}
