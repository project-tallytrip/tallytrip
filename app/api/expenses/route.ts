import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type SplitInput = { userId: string; amount: number };

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const tripId = new URL(request.url).searchParams.get("tripId");
    if (!tripId) return NextResponse.json({ error: "tripId is required" }, { status: 400 });
    const { data, error } = await supabase.from("expenses").select("*, expense_splits(*)").eq("trip_id", tripId).order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ expenses: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const amount = Number(body.amount);
    const splits = Array.isArray(body.splits) ? body.splits as SplitInput[] : [];
    const splitTotal = splits.reduce((sum, split) => sum + Number(split.amount), 0);
    if (!body.tripId || !body.title?.trim() || !body.paidBy || amount <= 0 || !splits.length || Math.abs(splitTotal - amount) > 0.01) {
      return NextResponse.json({ error: "Expense details or split amounts are invalid" }, { status: 400 });
    }
    const { data: expense, error: expenseError } = await supabase.from("expenses").insert({
      trip_id: body.tripId,
      created_by: user.id,
      paid_by: body.paidBy,
      title: body.title.trim(),
      amount,
      currency: body.currency || "EUR",
      category: body.category || "Other",
      payment_date: body.date || new Date().toISOString().slice(0, 10),
      payment_time: body.time || new Date().toTimeString().slice(0, 8),
      place: body.place || null,
      latitude: body.latitude ?? null,
      longitude: body.longitude ?? null,
      receipt_path: body.receiptPath || null,
      split_method: body.splitMethod || "equal",
    }).select().single();
    if (expenseError) throw expenseError;
    const { error: splitError } = await supabase.from("expense_splits").insert(splits.map((split) => ({ expense_id: expense.id, user_id: split.userId, amount: Number(split.amount) })));
    if (splitError) {
      await supabase.from("expenses").delete().eq("id", expense.id);
      throw splitError;
    }
    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to add expense" }, { status: 500 });
  }
}
