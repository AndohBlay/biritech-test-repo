import { useEffect, useState } from "react";
import { fetchCumulativeGPA } from "../../lib/results";
import { fetchRecentActivity, fetchUpcomingEvents, type ActivityItem, type UpcomingEvent } from "../../lib/overview";

interface Student {
  id: string;
  name: string;
  program: string;
  year: number;
}

interface Props {
  student: Student;
  onNavigate: (page: string) => void;
}

const quickCards = [
  { title: "Academic Results", icon: "📊", color: "#0d2b6e", light: "#e8eef8", page: "results", desc: "View & download results" },
  { title: "Reading Materials", icon: "📚", color: "#0a6640", light: "#e6f4ed", page: "materials", desc: "Course notes & textbooks" },
  { title: "Attachment & Placement", icon: "🏭", color: "#92400e", light: "#fef3c7", page: "placement", desc: "Industrial placement info" },
];

export default function OverviewPage({ student, onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gpa, setGpa] = useState<string | null>(null);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<UpcomingEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([
      fetchCumulativeGPA(student.id),
      fetchRecentActivity(student.id),
      fetchUpcomingEvents(),
    ])
      .then(([gpaValue, activity, events]) => {
        if (cancelled) return;
        setGpa(gpaValue);
        setRecentActivity(activity);
        setUpcomingEvents(events);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [student.id]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Welcome banner */}
      <div style={{
        background: "linear-gradient(120deg, var(--navy) 0%, var(--navy-mid) 100%)",
        borderRadius: "16px",
        padding: "1.8rem 2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem",
      }}>
        <div>
          <p style={{ color: "rgba(255,255,255,0.65)", margin: "0 0 4px", fontSize: "0.9rem" }}>Welcome back,</p>
          <h2 style={{ color: "#fff", margin: "0 0 4px", fontSize: "1.6rem" }}>{student.name}</h2>
          <p style={{ color: "rgba(255,255,255,0.55)", margin: 0, fontSize: "0.82rem" }}>
            {student.id} · {student.program} · Year {student.year}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{
            background: "rgba(240,165,0,0.15)", border: "1px solid rgba(240,165,0,0.3)",
            borderRadius: "12px", padding: "0.6rem 1rem",
          }}>
            <div style={{ color: "var(--gold)", fontWeight: 700, fontSize: "0.8rem" }}>Academic Standing</div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: "1.3rem" }}>
              {loading ? "…" : gpa !== null && Number(gpa) >= 3.0 ? "Good Standing" : gpa !== null ? "Needs Review" : "—"}
            </div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.72rem" }}>
              {loading ? "Loading GPA…" : gpa !== null ? `GPA: ${gpa} / 4.0` : "No results yet"}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          background: "#fff1f1", border: "1px solid #fca5a5", color: "#dc2626",
          borderRadius: "10px", padding: "1rem 1.2rem", fontSize: "0.9rem",
        }}>
          {error}
        </div>
      )}

      {/* Quick access cards */}
      <div>
        <h3 style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--muted-foreground)", marginBottom: "0.75rem" }}>
          Quick Access
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          {quickCards.map((card) => (
            <button
              key={card.page}
              onClick={() => onNavigate(card.page)}
              style={{
                background: "#fff",
                border: "1px solid var(--border)",
                borderRadius: "14px",
                padding: "1.3rem",
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "transform 0.15s, box-shadow 0.15s",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "";
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: "10px",
                background: card.light, display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.3rem",
              }}>
                {card.icon}
              </div>
              <div style={{ fontWeight: 700, color: card.color, fontSize: "0.95rem" }}>{card.title}</div>
              <div style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>{card.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Two columns: activity + events */}
      <div className="grid-2">
        {/* Recent Activity */}
        <div style={{ background: "#fff", borderRadius: "14px", padding: "1.3rem", border: "1px solid var(--border)" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--navy)", marginBottom: "1rem" }}>Recent Activity</h3>
          {loading ? (
            <div style={{ color: "var(--muted-foreground)", fontSize: "0.85rem" }}>Loading…</div>
          ) : recentActivity.length === 0 ? (
            <div style={{ color: "var(--muted-foreground)", fontSize: "0.85rem" }}>No recent activity.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {recentActivity.map((act, i) => (
                <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: "8px",
                    background: "var(--navy-pale)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "0.95rem", flexShrink: 0,
                  }}>
                    {act.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: "0.87rem", color: "var(--foreground)", fontWeight: 500 }}>{act.action}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", marginTop: "2px" }}>{act.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Events */}
        <div style={{ background: "#fff", borderRadius: "14px", padding: "1.3rem", border: "1px solid var(--border)" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--navy)", marginBottom: "1rem" }}>Upcoming Events</h3>
          {loading ? (
            <div style={{ color: "var(--muted-foreground)", fontSize: "0.85rem" }}>Loading…</div>
          ) : upcomingEvents.length === 0 ? (
            <div style={{ color: "var(--muted-foreground)", fontSize: "0.85rem" }}>No upcoming events.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {upcomingEvents.map((ev, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "0.65rem 0.9rem",
                  background: "var(--background)",
                  borderRadius: "8px",
                  gap: "0.5rem",
                }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--foreground)", fontWeight: 500 }}>{ev.event}</span>
                  <span style={{
                    fontSize: "0.72rem", fontWeight: 700, color: "var(--navy)",
                    background: "var(--navy-pale)", padding: "3px 8px", borderRadius: "50px", flexShrink: 0,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                    {ev.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
