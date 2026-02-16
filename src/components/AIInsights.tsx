"use client";

import { WeeklyGoal, DailyAction, Habit, HabitLog, AIPlanSuggestion, PerformanceSnapshot } from "@/lib/types";
import { generateSuggestions, calculatePerformance } from "@/lib/ai-engine";
import { getCurrentWeekStart } from "@/lib/date-utils";

const TYPE_STYLES: Record<string, { border: string; bg: string; icon: string }> = {
  goal_adjustment: {
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
    icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z",
  },
  new_action: {
    border: "border-blue-500/30",
    bg: "bg-blue-500/10",
    icon: "M12 4v16m8-8H4",
  },
  habit_recommendation: {
    border: "border-purple-500/30",
    bg: "bg-purple-500/10",
    icon: "M13 10V3L4 14h7v7l9-11h-7z",
  },
  encouragement: {
    border: "border-green-500/30",
    bg: "bg-green-500/10",
    icon: "M5 13l4 4L19 7",
  },
};

interface Props {
  goals: WeeklyGoal[];
  actions: DailyAction[];
  habits: Habit[];
  habitLogs: HabitLog[];
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 text-center">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  );
}

export default function AIInsights({ goals, actions, habits, habitLogs }: Props) {
  const weekStart = getCurrentWeekStart();
  const suggestions: AIPlanSuggestion[] = generateSuggestions(goals, actions, habits, habitLogs, weekStart);
  const perf: PerformanceSnapshot = calculatePerformance(goals, actions, habits, habitLogs, weekStart);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">AI Insights & Performance</h2>

      {/* Performance stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Goals"
          value={`${perf.goalsCompleted}/${perf.goalsTotal}`}
          sub="completed"
        />
        <StatCard
          label="Actions"
          value={`${perf.actionsCompleted}/${perf.actionsTotal}`}
          sub="completed"
        />
        <StatCard
          label="Habit Rate"
          value={`${Math.round(perf.habitCompletionRate * 100)}%`}
          sub="this week"
        />
        <StatCard
          label="Avg Streak"
          value={Math.round(perf.averageStreak)}
          sub="days"
        />
      </div>

      {/* AI Suggestions */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
          Strategic Recommendations
        </h3>
        {suggestions.map((suggestion, idx) => {
          const style = TYPE_STYLES[suggestion.type];
          return (
            <div
              key={idx}
              className={`border ${style.border} ${style.bg} rounded-xl p-4`}
            >
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={style.icon}
                  />
                </svg>
                <div className="flex-1">
                  <p className="text-sm text-gray-200">{suggestion.message}</p>
                  {suggestion.suggestedActions && suggestion.suggestedActions.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {suggestion.suggestedActions.map((action, i) => (
                        <li key={i} className="text-xs text-gray-400 flex items-center gap-1.5">
                          <span className="w-1 h-1 bg-gray-500 rounded-full flex-shrink-0" />
                          {action}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
