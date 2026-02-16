import { startOfWeek, format, addDays, isToday, isBefore, parseISO } from "date-fns";

export function getCurrentWeekStart(): string {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Monday
  return format(weekStart, "yyyy-MM-dd");
}

export function getWeekDates(weekStart: string): string[] {
  const start = parseISO(weekStart);
  return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), "yyyy-MM-dd"));
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "MMM d");
}

export function formatDayName(dateStr: string): string {
  return format(parseISO(dateStr), "EEE");
}

export function isTodayDate(dateStr: string): boolean {
  return isToday(parseISO(dateStr));
}

export function isPastDate(dateStr: string): boolean {
  return isBefore(parseISO(dateStr), new Date()) && !isToday(parseISO(dateStr));
}

export function getToday(): string {
  return format(new Date(), "yyyy-MM-dd");
}
