import { NextRequest, NextResponse } from "next/server";
import { Habit, HabitLog } from "@/lib/types";

let habits: Habit[] = [];
let habitLogs: HabitLog[] = [];

export async function GET() {
  return NextResponse.json({ habits, habitLogs });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (body.type === "habit") {
    const habit: Habit = {
      id: crypto.randomUUID(),
      name: body.name,
      description: body.description || "",
      frequency: body.frequency || "daily",
      category: body.category || "personal",
      streak: 0,
      bestStreak: 0,
      createdAt: new Date().toISOString(),
    };
    habits.push(habit);
    return NextResponse.json(habit, { status: 201 });
  }

  if (body.type === "log") {
    const existingIdx = habitLogs.findIndex(
      (l) => l.habitId === body.habitId && l.date === body.date
    );

    if (existingIdx !== -1) {
      habitLogs[existingIdx].completed = !habitLogs[existingIdx].completed;
      return NextResponse.json(habitLogs[existingIdx]);
    }

    const log: HabitLog = {
      id: crypto.randomUUID(),
      habitId: body.habitId,
      date: body.date,
      completed: true,
    };
    habitLogs.push(log);
    return NextResponse.json(log, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  habits = habits.filter((h) => h.id !== id);
  habitLogs = habitLogs.filter((l) => l.habitId !== id);
  return NextResponse.json({ success: true });
}
