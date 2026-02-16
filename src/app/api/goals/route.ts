import { NextRequest, NextResponse } from "next/server";
import { WeeklyGoal } from "@/lib/types";
import { suggestDailyActions } from "@/lib/ai-engine";

// In a production app, this would use a database.
// The client-side localStorage is the primary store for this app,
// but these API routes demonstrate the server-side structure.

let goals: WeeklyGoal[] = [];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const weekStart = searchParams.get("weekStart");

  const filtered = weekStart
    ? goals.filter((g) => g.weekStart === weekStart)
    : goals;

  return NextResponse.json(filtered);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const goal: WeeklyGoal = {
    id: crypto.randomUUID(),
    title: body.title,
    description: body.description || "",
    category: body.category || "personal",
    weekStart: body.weekStart,
    status: "active",
    progress: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  goals.push(goal);

  const suggestedActions = suggestDailyActions(goal);

  return NextResponse.json({ goal, suggestedActions }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const idx = goals.findIndex((g) => g.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Goal not found" }, { status: 404 });
  }

  goals[idx] = { ...goals[idx], ...body, updatedAt: new Date().toISOString() };
  return NextResponse.json(goals[idx]);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  goals = goals.filter((g) => g.id !== id);
  return NextResponse.json({ success: true });
}
