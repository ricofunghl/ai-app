import { WeeklyGoal, DailyAction, Habit, HabitLog, AIPlanSuggestion, PerformanceSnapshot } from "./types";

export function calculatePerformance(
  goals: WeeklyGoal[],
  actions: DailyAction[],
  habits: Habit[],
  habitLogs: HabitLog[],
  weekStart: string
): PerformanceSnapshot {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const weekEndStr = weekEnd.toISOString().split("T")[0];

  const weekGoals = goals.filter((g) => g.weekStart === weekStart);
  const weekActions = actions.filter(
    (a) => a.date >= weekStart && a.date < weekEndStr
  );

  const totalLogs = habitLogs.filter(
    (l) => l.date >= weekStart && l.date < weekEndStr
  );
  const completedLogs = totalLogs.filter((l) => l.completed);

  return {
    weekStart,
    goalsCompleted: weekGoals.filter((g) => g.status === "completed").length,
    goalsTotal: weekGoals.length,
    actionsCompleted: weekActions.filter((a) => a.completed).length,
    actionsTotal: weekActions.length,
    habitCompletionRate:
      totalLogs.length > 0 ? completedLogs.length / totalLogs.length : 0,
    averageStreak:
      habits.length > 0
        ? habits.reduce((sum, h) => sum + h.streak, 0) / habits.length
        : 0,
  };
}

export function generateSuggestions(
  goals: WeeklyGoal[],
  actions: DailyAction[],
  habits: Habit[],
  habitLogs: HabitLog[],
  currentWeek: string
): AIPlanSuggestion[] {
  const suggestions: AIPlanSuggestion[] = [];
  const perf = calculatePerformance(goals, actions, habits, habitLogs, currentWeek);

  // Analyze goal performance
  const weekGoals = goals.filter((g) => g.weekStart === currentWeek);
  for (const goal of weekGoals) {
    const goalActions = actions.filter(
      (a) => a.goalId === goal.id
    );
    const completedActions = goalActions.filter((a) => a.completed);
    const completionRate = goalActions.length > 0 ? completedActions.length / goalActions.length : 0;

    if (completionRate < 0.3 && goalActions.length > 0) {
      suggestions.push({
        type: "goal_adjustment",
        message: `"${goal.title}" is falling behind with only ${Math.round(completionRate * 100)}% of actions completed. Consider breaking it into smaller, more achievable steps or adjusting the timeline.`,
        relatedGoalId: goal.id,
        suggestedActions: [
          `Review and simplify actions for "${goal.title}"`,
          `Set a specific 15-minute block to start on the next action`,
          `Identify and remove blockers for this goal`,
        ],
      });
    } else if (completionRate >= 0.8 && goalActions.length > 0) {
      suggestions.push({
        type: "encouragement",
        message: `Great progress on "${goal.title}"! You've completed ${completedActions.length}/${goalActions.length} actions. Keep the momentum going!`,
        relatedGoalId: goal.id,
      });
    }
  }

  // Analyze habit streaks
  for (const habit of habits) {
    if (habit.streak === 0) {
      const recentLogs = habitLogs
        .filter((l) => l.habitId === habit.id && l.completed)
        .length;
      if (recentLogs > 0) {
        suggestions.push({
          type: "habit_recommendation",
          message: `Your "${habit.name}" streak was broken. Try pairing it with an existing routine to rebuild consistency. Even a minimal effort counts!`,
        });
      }
    } else if (habit.streak >= 7) {
      suggestions.push({
        type: "encouragement",
        message: `Amazing! You've maintained "${habit.name}" for ${habit.streak} days straight. You're building a lasting habit!`,
      });
    }
  }

  // Overall performance suggestions
  if (perf.actionsTotal > 0 && perf.actionsCompleted / perf.actionsTotal < 0.5) {
    suggestions.push({
      type: "goal_adjustment",
      message: `You're completing less than half of your planned daily actions. Consider reducing the number of actions per day to focus on quality over quantity.`,
      suggestedActions: [
        "Limit daily actions to your top 3 priorities",
        "Schedule specific time blocks for each action",
        "Review if actions are too ambitious and need breaking down",
      ],
    });
  }

  if (perf.habitCompletionRate > 0.8 && perf.actionsCompleted / Math.max(perf.actionsTotal, 1) > 0.7) {
    suggestions.push({
      type: "encouragement",
      message: `Outstanding week! Your habit completion rate is ${Math.round(perf.habitCompletionRate * 100)}% and you're crushing your daily actions. Consider leveling up with a new challenge!`,
    });
  }

  // Add a new action suggestion if few actions exist
  if (weekGoals.length > 0 && actions.filter((a) => a.date >= currentWeek).length < weekGoals.length) {
    suggestions.push({
      type: "new_action",
      message: `Some goals don't have enough daily actions planned. Break each goal into at least 2-3 concrete daily actions for better progress tracking.`,
      suggestedActions: weekGoals
        .filter(
          (g) =>
            actions.filter((a) => a.goalId === g.id).length === 0
        )
        .map((g) => `Add daily actions for "${g.title}"`),
    });
  }

  // Default suggestion if nothing else
  if (suggestions.length === 0) {
    if (weekGoals.length === 0) {
      suggestions.push({
        type: "new_action",
        message: "Start your week strong! Set 2-3 weekly goals to give your days direction and purpose.",
        suggestedActions: [
          "Add a health or fitness goal",
          "Add a career or learning goal",
          "Add a personal development goal",
        ],
      });
    } else {
      suggestions.push({
        type: "encouragement",
        message: "You're on track! Keep focusing on your daily actions and maintaining your habits. Consistency is the key to long-term success.",
      });
    }
  }

  return suggestions;
}

export function suggestDailyActions(goal: WeeklyGoal): string[] {
  const actionTemplates: Record<string, string[]> = {
    health: [
      "30-minute workout session",
      "Prepare a healthy meal",
      "10-minute meditation",
      "Track water intake (8 glasses)",
      "Go for a 20-minute walk",
      "Stretch for 10 minutes",
    ],
    career: [
      "Complete one key project task",
      "Review and respond to priority emails",
      "30-minute focused deep work session",
      "Update project documentation",
      "Network: reach out to one contact",
      "Learn a new skill for 20 minutes",
    ],
    learning: [
      "Read for 30 minutes",
      "Complete one lesson/module",
      "Practice with exercises for 20 minutes",
      "Watch an educational video",
      "Write notes or summary of learnings",
      "Apply one new concept in a project",
    ],
    personal: [
      "Journal for 10 minutes",
      "Spend quality time with family/friends",
      "Work on a hobby for 30 minutes",
      "Declutter one area of your space",
      "Practice gratitude (write 3 things)",
      "Digital detox for 1 hour",
    ],
    finance: [
      "Review daily spending",
      "Research one investment opportunity",
      "Update budget spreadsheet",
      "Cancel one unused subscription",
      "Read one finance article",
      "Set up automatic savings transfer",
    ],
  };

  return actionTemplates[goal.category] || actionTemplates.personal;
}
