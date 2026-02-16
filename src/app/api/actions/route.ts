import { NextRequest, NextResponse } from "next/server";
import { DailyAction } from "@/lib/types";

let actions: DailyAction[] = [];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const goalId = searchParams.get("goalId");

  let filtered = actions;
  if (date) filtered = filtered.filter((a) => a.date === date);
  if (goalId) filtered = filtered.filter((a) => a.goalId === goalId);

  return NextResponse.json(filtered);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const action: DailyAction = {
    id: crypto.randomUUID(),
    goalId: body.goalId || "",
    title: body.title,
    date: body.date,
    completed: false,
    priority: body.priority || "medium",
    estimatedMinutes: body.estimatedMinutes || 30,
    notes: body.notes,
    createdAt: new Date().toISOString(),
  };

  actions.push(action);
  return NextResponse.json(action, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const idx = actions.findIndex((a) => a.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Action not found" }, { status: 404 });
  }

  actions[idx] = { ...actions[idx], ...body };
  return NextResponse.json(actions[idx]);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  actions = actions.filter((a) => a.id !== id);
  return NextResponse.json({ success: true });
}
