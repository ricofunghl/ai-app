"use client";

import { useState, useEffect, useCallback } from "react";
import { WeeklyGoal, DailyAction, Habit, HabitLog } from "./types";
import { loadStore, saveStore } from "./store";

export function useStore() {
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [actions, setActions] = useState<DailyAction[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const store = loadStore();
    setGoals(store.goals);
    setActions(store.actions);
    setHabits(store.habits);
    setHabitLogs(store.habitLogs);
    setLoaded(true);
  }, []);

  const persist = useCallback(
    (g: WeeklyGoal[], a: DailyAction[], h: Habit[], hl: HabitLog[]) => {
      saveStore({ goals: g, actions: a, habits: h, habitLogs: hl });
    },
    []
  );

  // Goals
  const addGoal = useCallback(
    (goal: WeeklyGoal) => {
      setGoals((prev) => {
        const next = [...prev, goal];
        persist(next, actions, habits, habitLogs);
        return next;
      });
    },
    [actions, habits, habitLogs, persist]
  );

  const updateGoal = useCallback(
    (id: string, updates: Partial<WeeklyGoal>) => {
      setGoals((prev) => {
        const next = prev.map((g) =>
          g.id === id ? { ...g, ...updates, updatedAt: new Date().toISOString() } : g
        );
        persist(next, actions, habits, habitLogs);
        return next;
      });
    },
    [actions, habits, habitLogs, persist]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => {
        const next = prev.filter((g) => g.id !== id);
        const nextActions = actions.filter((a) => a.goalId !== id);
        setActions(nextActions);
        persist(next, nextActions, habits, habitLogs);
        return next;
      });
    },
    [actions, habits, habitLogs, persist]
  );

  // Actions
  const addAction = useCallback(
    (action: DailyAction) => {
      setActions((prev) => {
        const next = [...prev, action];
        persist(goals, next, habits, habitLogs);
        return next;
      });
    },
    [goals, habits, habitLogs, persist]
  );

  const updateAction = useCallback(
    (id: string, updates: Partial<DailyAction>) => {
      setActions((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
        persist(goals, next, habits, habitLogs);
        return next;
      });
    },
    [goals, habits, habitLogs, persist]
  );

  const deleteAction = useCallback(
    (id: string) => {
      setActions((prev) => {
        const next = prev.filter((a) => a.id !== id);
        persist(goals, next, habits, habitLogs);
        return next;
      });
    },
    [goals, habits, habitLogs, persist]
  );

  // Habits
  const addHabit = useCallback(
    (habit: Habit) => {
      setHabits((prev) => {
        const next = [...prev, habit];
        persist(goals, actions, next, habitLogs);
        return next;
      });
    },
    [goals, actions, habitLogs, persist]
  );

  const updateHabit = useCallback(
    (id: string, updates: Partial<Habit>) => {
      setHabits((prev) => {
        const next = prev.map((h) => (h.id === id ? { ...h, ...updates } : h));
        persist(goals, actions, next, habitLogs);
        return next;
      });
    },
    [goals, actions, habitLogs, persist]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setHabits((prev) => {
        const next = prev.filter((h) => h.id !== id);
        const nextLogs = habitLogs.filter((l) => l.habitId !== id);
        setHabitLogs(nextLogs);
        persist(goals, actions, next, nextLogs);
        return next;
      });
    },
    [goals, actions, habitLogs, persist]
  );

  // Habit logs
  const toggleHabitLog = useCallback(
    (habitId: string, date: string) => {
      setHabitLogs((prev) => {
        const existingIdx = prev.findIndex(
          (l) => l.habitId === habitId && l.date === date
        );
        let next: HabitLog[];
        if (existingIdx !== -1) {
          next = prev.map((l, i) =>
            i === existingIdx ? { ...l, completed: !l.completed } : l
          );
        } else {
          next = [
            ...prev,
            { id: crypto.randomUUID(), habitId, date, completed: true },
          ];
        }

        // Recalculate streak
        setHabits((hPrev) => {
          const hNext = hPrev.map((h) => {
            if (h.id !== habitId) return h;
            const logs = next
              .filter((l) => l.habitId === habitId && l.completed)
              .map((l) => l.date)
              .sort()
              .reverse();
            let streak = 0;
            const today = new Date();
            for (let i = 0; i < 365; i++) {
              const d = new Date(today);
              d.setDate(d.getDate() - i);
              const dateStr = d.toISOString().split("T")[0];
              if (logs.includes(dateStr)) {
                streak++;
              } else if (i > 0) {
                break;
              }
            }
            return {
              ...h,
              streak,
              bestStreak: Math.max(h.bestStreak, streak),
            };
          });
          persist(goals, actions, hNext, next);
          return hNext;
        });

        return next;
      });
    },
    [goals, actions, persist]
  );

  const isHabitCompleted = useCallback(
    (habitId: string, date: string) => {
      return habitLogs.some(
        (l) => l.habitId === habitId && l.date === date && l.completed
      );
    },
    [habitLogs]
  );

  return {
    goals,
    actions,
    habits,
    habitLogs,
    loaded,
    addGoal,
    updateGoal,
    deleteGoal,
    addAction,
    updateAction,
    deleteAction,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitLog,
    isHabitCompleted,
  };
}
