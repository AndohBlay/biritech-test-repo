import { supabase } from "./supabase";

export interface ActivityItem {
  action: string;
  time: string;
  icon: string;
  type: string;
}

interface ActivityRow {
  action: string;
  icon: string;
  activity_type: string;
  occurred_at: string;
}

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return "1 week ago";
  if (weeks < 5) return `${weeks} weeks ago`;
  const months = Math.floor(days / 30);
  return months <= 1 ? "1 month ago" : `${months} months ago`;
}

function toActivityItem(row: ActivityRow): ActivityItem {
  return {
    action: row.action,
    time: relativeTime(row.occurred_at),
    icon: row.icon,
    type: row.activity_type,
  };
}

/**
 * Fetches recent activity visible to a student: broadcast entries
 * (student_id is null) plus anything scoped to their own record.
 * RLS enforces the same scoping server-side; the .or() filter here
 * just avoids depending solely on that for correctness of ordering.
 */
export async function fetchRecentActivity(studentId: string, limit = 6): Promise<ActivityItem[]> {
  const normalizedId = studentId.trim().toUpperCase();
  const { data, error } = await supabase
    .from("activity_log")
    .select("action, icon, activity_type, occurred_at")
    .or(`student_id.is.null,student_id.eq.${normalizedId}`)
    .order("occurred_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toActivityItem(row as ActivityRow));
}

export interface UpcomingEvent {
  event: string;
  date: string;
}

interface CalendarEventRow {
  title: string;
  event_date: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Fetches institute-wide calendar events from today onward. */
export async function fetchUpcomingEvents(limit = 6): Promise<UpcomingEvent[]> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("calendar_events")
    .select("title, event_date")
    .gte("event_date", today)
    .order("event_date", { ascending: true })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => {
    const r = row as CalendarEventRow;
    return { event: r.title, date: formatDate(r.event_date) };
  });
}
