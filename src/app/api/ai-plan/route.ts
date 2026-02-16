import { NextRequest, NextResponse } from "next/server";
import { WeeklyGoal, DailyAction, Habit, HabitLog } from "@/lib/types";
import { generateSuggestions, calculatePerformance, suggestDailyActions } from "@/lib/ai-engine";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    goals,
    actions,
    habits,
    habitLogs,
    weekStart,
  }: {
    goals: WeeklyGoal[];
    actions: DailyAction[];
    habits: Habit[];
    habitLogs: HabitLog[];
    weekStart: string;
  } = body;

  const suggestions = generateSuggestions(goals, actions, habits, habitLogs, weekStart);
  const performance = calculatePerformance(goals, actions, habits, habitLogs, weekStart);

  // Generate action suggestions for each active goal
  const goalActionSuggestions = goals
    .filter((g) => g.status === "active" && g.weekStart === weekStart)
    .map((goal) => ({
      goalId: goal.id,
      goalTitle: goal.title,
      suggestedActions: suggestDailyActions(goal),
    }));

  return NextResponse.json({
    suggestions,
    performance,
    goalActionSuggestions,
  });
}
