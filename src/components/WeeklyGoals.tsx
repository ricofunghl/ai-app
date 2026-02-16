"use client";

import { useState } from "react";
import { WeeklyGoal } from "@/lib/types";
import { getCurrentWeekStart } from "@/lib/date-utils";

const CATEGORIES: WeeklyGoal["category"][] = [
  "health",
  "career",
  "learning",
  "personal",
  "finance",
];

const CATEGORY_COLORS: Record<string, string> = {
  health: "bg-green-500/20 text-green-400 border-green-500/30",
  career: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  learning: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  personal: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  finance: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
};

const STATUS_COLORS: Record<string, string> = {
  active: "bg-blue-500/20 text-blue-400",
  completed: "bg-green-500/20 text-green-400",
  missed: "bg-red-500/20 text-red-400",
  adjusted: "bg-amber-500/20 text-amber-400",
};

interface Props {
  goals: WeeklyGoal[];
  onAdd: (goal: WeeklyGoal) => void;
  onUpdate: (id: string, updates: Partial<WeeklyGoal>) => void;
  onDelete: (id: string) => void;
}

export default function WeeklyGoals({ goals, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<WeeklyGoal["category"]>("personal");

  const weekStart = getCurrentWeekStart();
  const weekGoals = goals.filter((g) => g.weekStart === weekStart);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category,
      weekStart,
      status: "active",
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setTitle("");
    setDescription("");
    setCategory("personal");
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Weekly Goals</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? "Cancel" : "+ New Goal"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 space-y-3"
        >
          <input
            type="text"
            placeholder="Goal title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <textarea
            placeholder="Description (optional)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  category === cat
                    ? CATEGORY_COLORS[cat]
                    : "bg-gray-800 text-gray-400 border-gray-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add Goal
          </button>
        </form>
      )}

      {weekGoals.length === 0 ? (
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-8 text-center">
          <p className="text-gray-400">No goals set for this week yet.</p>
          <p className="text-gray-500 text-sm mt-1">
            Click &quot;+ New Goal&quot; to get started!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {weekGoals.map((goal) => (
            <div
              key={goal.id}
              className="bg-gray-800/50 border border-gray-700 rounded-xl p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-white">{goal.title}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium border ${CATEGORY_COLORS[goal.category]}`}
                    >
                      {goal.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[goal.status]}`}
                    >
                      {goal.status}
                    </span>
                  </div>
                  {goal.description && (
                    <p className="text-gray-400 text-sm mt-1">{goal.description}</p>
                  )}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                      <span>Progress</span>
                      <span>{goal.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {goal.status === "active" && (
                    <button
                      onClick={() => onUpdate(goal.id, { status: "completed", progress: 100 })}
                      className="p-1.5 text-gray-400 hover:text-green-400 transition-colors"
                      title="Mark complete"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(goal.id)}
                    className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
