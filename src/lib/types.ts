export interface WeeklyGoal {
  id: string;
  title: string;
  description: string;
  category: "health" | "career" | "learning" | "personal" | "finance";
  weekStart: string; // ISO date string (Monday)
  status: "active" | "completed" | "missed" | "adjusted";
  progress: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

export interface DailyAction {
  id: string;
  goalId: string;
  title: string;
  date: string; // ISO date string
  completed: boolean;
  priority: "high" | "medium" | "low";
  estimatedMinutes: number;
  actualMinutes?: number;
  notes?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  frequency: "daily" | "weekdays" | "weekends" | "custom";
  customDays?: number[]; // 0=Sun, 6=Sat
  streak: number;
  bestStreak: number;
  category: "health" | "career" | "learning" | "personal" | "finance";
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
}

export interface PerformanceSnapshot {
  weekStart: string;
  goalsCompleted: number;
  goalsTotal: number;
  actionsCompleted: number;
  actionsTotal: number;
  habitCompletionRate: number;
  averageStreak: number;
}

export interface AIPlanSuggestion {
  type: "goal_adjustment" | "new_action" | "habit_recommendation" | "encouragement";
  message: string;
  relatedGoalId?: string;
  suggestedActions?: string[];
}
