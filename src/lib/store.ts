import { WeeklyGoal, DailyAction, Habit, HabitLog } from "./types";

// In-memory store (persisted to localStorage on client)
interface Store {
  goals: WeeklyGoal[];
  actions: DailyAction[];
  habits: Habit[];
  habitLogs: HabitLog[];
}

const defaultStore: Store = {
  goals: [],
  actions: [],
  habits: [],
  habitLogs: [],
};

const STORE_KEY = "life-planner-store";

export function loadStore(): Store {
  if (typeof window === "undefined") return defaultStore;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultStore;
    return JSON.parse(raw) as Store;
  } catch {
    return defaultStore;
  }
}

export function saveStore(store: Store): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

// Goal operations
export function addGoal(goal: WeeklyGoal): Store {
  const store = loadStore();
  store.goals.push(goal);
  saveStore(store);
  return store;
}

export function updateGoal(id: string, updates: Partial<WeeklyGoal>): Store {
  const store = loadStore();
  const idx = store.goals.findIndex((g) => g.id === id);
  if (idx !== -1) {
    store.goals[idx] = { ...store.goals[idx], ...updates, updatedAt: new Date().toISOString() };
  }
  saveStore(store);
  return store;
}

export function deleteGoal(id: string): Store {
  const store = loadStore();
  store.goals = store.goals.filter((g) => g.id !== id);
  store.actions = store.actions.filter((a) => a.goalId !== id);
  saveStore(store);
  return store;
}

// Action operations
export function addAction(action: DailyAction): Store {
  const store = loadStore();
  store.actions.push(action);
  saveStore(store);
  return store;
}

export function updateAction(id: string, updates: Partial<DailyAction>): Store {
  const store = loadStore();
  const idx = store.actions.findIndex((a) => a.id === id);
  if (idx !== -1) {
    store.actions[idx] = { ...store.actions[idx], ...updates };
  }
  saveStore(store);
  return store;
}

export function deleteAction(id: string): Store {
  const store = loadStore();
  store.actions = store.actions.filter((a) => a.id !== id);
  saveStore(store);
  return store;
}

// Habit operations
export function addHabit(habit: Habit): Store {
  const store = loadStore();
  store.habits.push(habit);
  saveStore(store);
  return store;
}

export function updateHabit(id: string, updates: Partial<Habit>): Store {
  const store = loadStore();
  const idx = store.habits.findIndex((h) => h.id === id);
  if (idx !== -1) {
    store.habits[idx] = { ...store.habits[idx], ...updates };
  }
  saveStore(store);
  return store;
}

export function deleteHabit(id: string): Store {
  const store = loadStore();
  store.habits = store.habits.filter((h) => h.id !== id);
  store.habitLogs = store.habitLogs.filter((l) => l.habitId !== id);
  saveStore(store);
  return store;
}

// Habit log operations
export function toggleHabitLog(habitId: string, date: string): Store {
  const store = loadStore();
  const existingIdx = store.habitLogs.findIndex(
    (l) => l.habitId === habitId && l.date === date
  );

  if (existingIdx !== -1) {
    const wasCompleted = store.habitLogs[existingIdx].completed;
    store.habitLogs[existingIdx].completed = !wasCompleted;
  } else {
    store.habitLogs.push({
      id: crypto.randomUUID(),
      habitId,
      date,
      completed: true,
    });
  }

  // Recalculate streak
  const habit = store.habits.find((h) => h.id === habitId);
  if (habit) {
    const logs = store.habitLogs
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
    habit.streak = streak;
    habit.bestStreak = Math.max(habit.bestStreak, streak);
  }

  saveStore(store);
  return store;
}

export function getHabitLog(habitId: string, date: string): boolean {
  const store = loadStore();
  const log = store.habitLogs.find(
    (l) => l.habitId === habitId && l.date === date
  );
  return log?.completed ?? false;
}
