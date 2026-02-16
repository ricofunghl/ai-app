"use client";

import { useState } from "react";
import { useStore } from "@/lib/hooks";
import WeeklyGoals from "@/components/WeeklyGoals";
import DailyActions from "@/components/DailyActions";
import HabitTracker from "@/components/HabitTracker";
import AIInsights from "@/components/AIInsights";
import { getCurrentWeekStart, formatDate } from "@/lib/date-utils";
import { addDays, parseISO } from "date-fns";

type Tab = "dashboard" | "goals" | "actions" | "habits";

const TABS: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "goals", label: "Goals" },
  { id: "actions", label: "Actions" },
  { id: "habits", label: "Habits" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const store = useStore();

  const weekStart = getCurrentWeekStart();
  const weekEnd = formatDate(addDays(parseISO(weekStart), 6).toISOString().split("T")[0]);

  if (!store.loaded) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400 animate-pulse">Loading your planner...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Life Planner
              </h1>
              <p className="text-sm text-gray-400">
                Week of {formatDate(weekStart)} - {weekEnd}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 text-xs font-medium rounded-full border border-indigo-500/30">
                AI-Powered
              </span>
            </div>
          </div>

          {/* Tab navigation */}
          <nav className="flex gap-1 mt-4">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            {/* AI Insights at top */}
            <AIInsights
              goals={store.goals}
              actions={store.actions}
              habits={store.habits}
              habitLogs={store.habitLogs}
            />

            {/* Quick overview grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <WeeklyGoals
                  goals={store.goals}
                  onAdd={store.addGoal}
                  onUpdate={store.updateGoal}
                  onDelete={store.deleteGoal}
                />
              </div>
              <div>
                <DailyActions
                  actions={store.actions}
                  goals={store.goals}
                  onAdd={store.addAction}
                  onUpdate={store.updateAction}
                  onDelete={store.deleteAction}
                />
              </div>
            </div>

            {/* Habits */}
            <HabitTracker
              habits={store.habits}
              onAdd={store.addHabit}
              onUpdate={store.updateHabit}
              onDelete={store.deleteHabit}
              onToggleLog={store.toggleHabitLog}
              isHabitCompleted={store.isHabitCompleted}
            />
          </div>
        )}

        {activeTab === "goals" && (
          <WeeklyGoals
            goals={store.goals}
            onAdd={store.addGoal}
            onUpdate={store.updateGoal}
            onDelete={store.deleteGoal}
          />
        )}

        {activeTab === "actions" && (
          <DailyActions
            actions={store.actions}
            goals={store.goals}
            onAdd={store.addAction}
            onUpdate={store.updateAction}
            onDelete={store.deleteAction}
          />
        )}

        {activeTab === "habits" && (
          <HabitTracker
            habits={store.habits}
            onAdd={store.addHabit}
            onUpdate={store.updateHabit}
            onDelete={store.deleteHabit}
            onToggleLog={store.toggleHabitLog}
            isHabitCompleted={store.isHabitCompleted}
          />
        )}
      </main>
    </div>
  );
}
