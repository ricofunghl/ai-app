"use client";

import { useState } from "react";
import { Habit } from "@/lib/types";
import { getWeekDates, getCurrentWeekStart, formatDayName, isTodayDate } from "@/lib/date-utils";

const CATEGORY_EMOJIS: Record<string, string> = {
  health: "H",
  career: "C",
  learning: "L",
  personal: "P",
  finance: "F",
};

interface Props {
  habits: Habit[];
  onAdd: (habit: Habit) => void;
  onUpdate: (id: string, updates: Partial<Habit>) => void;
  onDelete: (id: string) => void;
  onToggleLog: (habitId: string, date: string) => void;
  isHabitCompleted: (habitId: string, date: string) => boolean;
}

export default function HabitTracker({
  habits,
  onAdd,
  onDelete,
  onToggleLog,
  isHabitCompleted,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState<Habit["frequency"]>("daily");
  const [category, setCategory] = useState<Habit["category"]>("personal");

  const weekDates = getWeekDates(getCurrentWeekStart());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      frequency,
      category,
      streak: 0,
      bestStreak: 0,
      createdAt: new Date().toISOString(),
    });
    setName("");
    setDescription("");
    setFrequency("daily");
    setCategory("personal");
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Habit Tracker</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? "Cancel" : "+ New Habit"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 space-y-3"
        >
          <input
            type="text"
            placeholder="Habit name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <textarea
            placeholder="Description (optional)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <div className="flex gap-3 flex-wrap">
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Habit["frequency"])}
              className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekends">Weekends</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Habit["category"])}
              className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="health">Health</option>
              <option value="career">Career</option>
              <option value="learning">Learning</option>
              <option value="personal">Personal</option>
              <option value="finance">Finance</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add Habit
          </button>
        </form>
      )}

      {habits.length === 0 ? (
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-8 text-center">
          <p className="text-gray-400">No habits tracked yet.</p>
          <p className="text-gray-500 text-sm mt-1">
            Start building consistency with daily habits!
          </p>
        </div>
      ) : (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
          {/* Header row with day names */}
          <div className="grid grid-cols-[1fr_repeat(7,40px)_60px] gap-1 p-3 border-b border-gray-700 text-xs text-gray-400">
            <div>Habit</div>
            {weekDates.map((date) => (
              <div
                key={date}
                className={`text-center ${isTodayDate(date) ? "text-indigo-400 font-bold" : ""}`}
              >
                {formatDayName(date)}
              </div>
            ))}
            <div className="text-center">Streak</div>
          </div>

          {/* Habit rows */}
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="grid grid-cols-[1fr_repeat(7,40px)_60px] gap-1 p-3 border-b border-gray-700/50 items-center group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-300">
                  {CATEGORY_EMOJIS[habit.category]}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{habit.name}</p>
                  <p className="text-xs text-gray-500">{habit.frequency}</p>
                </div>
                <button
                  onClick={() => onDelete(habit.id)}
                  className="p-1 text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {weekDates.map((date) => {
                const completed = isHabitCompleted(habit.id, date);
                return (
                  <button
                    key={date}
                    onClick={() => onToggleLog(habit.id, date)}
                    className={`w-8 h-8 mx-auto rounded-md flex items-center justify-center transition-colors ${
                      completed
                        ? "bg-green-500 text-white"
                        : isTodayDate(date)
                        ? "bg-gray-700 hover:bg-indigo-500/30 border border-indigo-500/30"
                        : "bg-gray-700/50 hover:bg-gray-600"
                    }`}
                  >
                    {completed && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                );
              })}
              <div className="text-center">
                <span className="text-sm font-bold text-amber-400">{habit.streak}</span>
                <span className="text-xs text-gray-500 block">best: {habit.bestStreak}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
