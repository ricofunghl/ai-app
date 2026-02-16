"use client";

import { useState } from "react";
import { DailyAction, WeeklyGoal } from "@/lib/types";
import { getToday, formatDate, formatDayName, isTodayDate, getWeekDates, getCurrentWeekStart } from "@/lib/date-utils";

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-500/20 text-red-400",
  medium: "bg-amber-500/20 text-amber-400",
  low: "bg-gray-500/20 text-gray-400",
};

interface Props {
  actions: DailyAction[];
  goals: WeeklyGoal[];
  onAdd: (action: DailyAction) => void;
  onUpdate: (id: string, updates: Partial<DailyAction>) => void;
  onDelete: (id: string) => void;
}

export default function DailyActions({ actions, goals, onAdd, onUpdate, onDelete }: Props) {
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [goalId, setGoalId] = useState("");
  const [priority, setPriority] = useState<DailyAction["priority"]>("medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);

  const weekDates = getWeekDates(getCurrentWeekStart());
  const dayActions = actions
    .filter((a) => a.date === selectedDate)
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

  const completedCount = dayActions.filter((a) => a.completed).length;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      goalId: goalId || goals[0]?.id || "",
      title: title.trim(),
      date: selectedDate,
      completed: false,
      priority,
      estimatedMinutes,
      createdAt: new Date().toISOString(),
    });
    setTitle("");
    setGoalId("");
    setPriority("medium");
    setEstimatedMinutes(30);
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Daily Actions</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? "Cancel" : "+ Add Action"}
        </button>
      </div>

      {/* Day selector */}
      <div className="flex gap-1 overflow-x-auto pb-2">
        {weekDates.map((date) => (
          <button
            key={date}
            onClick={() => setSelectedDate(date)}
            className={`flex flex-col items-center px-3 py-2 rounded-lg text-xs font-medium transition-colors min-w-[52px] ${
              selectedDate === date
                ? "bg-indigo-600 text-white"
                : isTodayDate(date)
                ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            <span>{formatDayName(date)}</span>
            <span className="text-sm font-bold mt-0.5">{formatDate(date)}</span>
          </button>
        ))}
      </div>

      {/* Progress bar */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-400">
            {completedCount}/{dayActions.length} completed
          </span>
          <span className="text-gray-400">
            {dayActions.length > 0 ? Math.round((completedCount / dayActions.length) * 100) : 0}%
          </span>
        </div>
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
            style={{
              width: `${dayActions.length > 0 ? (completedCount / dayActions.length) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 space-y-3"
        >
          <input
            type="text"
            placeholder="Action title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <div className="flex gap-3 flex-wrap">
            <select
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
              className="flex-1 min-w-[150px] px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="">Link to goal...</option>
              {goals
                .filter((g) => g.weekStart === getCurrentWeekStart())
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as DailyAction["priority"])}
              className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="number"
              placeholder="Minutes"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              min={5}
              max={480}
              className="w-24 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add Action
          </button>
        </form>
      )}

      {dayActions.length === 0 ? (
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-8 text-center">
          <p className="text-gray-400">No actions planned for this day.</p>
          <p className="text-gray-500 text-sm mt-1">Add actions to stay on track!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {dayActions.map((action) => {
            const linkedGoal = goals.find((g) => g.id === action.goalId);
            return (
              <div
                key={action.id}
                className={`flex items-center gap-3 bg-gray-800/50 border border-gray-700 rounded-lg p-3 transition-opacity ${
                  action.completed ? "opacity-60" : ""
                }`}
              >
                <button
                  onClick={() => onUpdate(action.id, { completed: !action.completed })}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    action.completed
                      ? "bg-green-500 border-green-500"
                      : "border-gray-500 hover:border-indigo-500"
                  }`}
                >
                  {action.completed && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${action.completed ? "line-through text-gray-500" : "text-white"}`}>
                    {action.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`px-1.5 py-0.5 rounded text-xs ${PRIORITY_COLORS[action.priority]}`}>
                      {action.priority}
                    </span>
                    <span className="text-xs text-gray-500">{action.estimatedMinutes}m</span>
                    {linkedGoal && (
                      <span className="text-xs text-gray-500 truncate">
                        {linkedGoal.title}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onDelete(action.id)}
                  className="p-1 text-gray-500 hover:text-red-400 transition-colors flex-shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
