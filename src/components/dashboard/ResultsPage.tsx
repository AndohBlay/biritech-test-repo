import { useEffect, useState } from "react";
import { toast } from "../../lib/toast";
import { fetchResultsByStudent, calcGPA, type ResultRow } from "../../lib/results";

interface Student {
  id: string;
  name: string;
  program: string;
  year: number;
}

function gradeColor(grade: string) {
  if (grade.startsWith("A")) return { bg: "#dcfce7", text: "#15803d" };
  if (grade.startsWith("B")) return { bg: "#dbeafe", text: "#1d4ed8" };
  if (grade.startsWith("C")) return { bg: "#fef9c3", text: "#a16207" };
  return { bg: "#fee2e2", text: "#dc2626" };
}

function downloadResultsCSV(semester: string, results: ResultRow[], studentName: string, studentId: string) {
  const rows = [
    ["Biri Technical Institute — Academic Results"],
    [`Student: ${studentName}`, `ID: ${studentId}`],
    [`Semester: ${semester}`],
    [],
    ["Course", "Code", "Credits", "Score", "Grade", "Remark"],
    ...results.map((r) => [r.course, r.code, r.credit, r.score, r.grade, r.remark]),
    [],
    [`GPA: ${calcGPA(results)}`],
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `BTI_Results_${semester.replace(/, /g, "_").replace(/ /g, "_")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast(`Results for ${semester} downloaded`, "⬇");
}

export default function ResultsPage({ student }: { student: Student }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [semesters, setSemesters] = useState<string[]>([]);
  const [resultsBySemester, setResultsBySemester] = useState<Record<string, ResultRow[]>>({});
  const [selectedSem, setSelectedSem] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchResultsByStudent(student.id)
      .then(({ semesters: sems, resultsBySemester: bySem }) => {
        if (cancelled) return;
        setSemesters(sems);
        setResultsBySemester(bySem);
        setSelectedSem((current) => (current && sems.includes(current) ? current : sems[0] ?? ""));
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load results.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [student.id]);

  const results = resultsBySemester[selectedSem] ?? [];
  const gpa = calcGPA(results);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2 style={{ color: "var(--navy)", margin: 0 }}>Academic Results</h2>
          <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: "0.88rem" }}>
            {student.name} · {student.id}
          </p>
        </div>
        <button
          onClick={() => downloadResultsCSV(selectedSem, results, student.name, student.id)}
          disabled={!selectedSem || results.length === 0}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: !selectedSem || results.length === 0 ? "var(--muted)" : "var(--navy)",
            color: !selectedSem || results.length === 0 ? "var(--muted-foreground)" : "#fff",
            border: "none", padding: "0.65rem 1.2rem",
            borderRadius: "10px", cursor: !selectedSem || results.length === 0 ? "not-allowed" : "pointer",
            fontFamily: "inherit", fontWeight: 700, fontSize: "0.88rem",
          }}
        >
          ⬇ Download Results
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
          Loading results…
        </div>
      )}

      {!loading && error && (
        <div style={{
          background: "#fff1f1", border: "1px solid #fca5a5", color: "#dc2626",
          borderRadius: "10px", padding: "1rem 1.2rem", fontSize: "0.9rem",
        }}>
          {error}
        </div>
      )}

      {!loading && !error && semesters.length === 0 && (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📭</div>
          <div>No results have been published yet.</div>
        </div>
      )}

      {!loading && !error && semesters.length > 0 && (
        <>
          {/* Semester tabs */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {semesters.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSem(s)}
                style={{
                  padding: "0.45rem 1rem",
                  borderRadius: "50px",
                  border: "1.5px solid",
                  borderColor: selectedSem === s ? "var(--navy)" : "var(--border)",
                  background: selectedSem === s ? "var(--navy)" : "#fff",
                  color: selectedSem === s ? "#fff" : "var(--muted-foreground)",
                  fontFamily: "inherit", fontSize: "0.82rem", fontWeight: 600,
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Summary stats */}
          <div className="grid-3">
            {[
              { label: "Semester GPA", value: gpa, color: "var(--navy)" },
              { label: "Courses", value: results.length, color: "var(--muted-foreground)" },
              { label: "Academic Standing", value: Number(gpa) >= 3.0 ? "Pass" : "Review", color: Number(gpa) >= 3.0 ? "#15803d" : "#a16207" },
            ].map((s) => (
              <div key={s.label} style={{ background: "#fff", borderRadius: "12px", padding: "1.1rem", border: "1px solid var(--border)", textAlign: "center" }}>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</div>
                <div style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", marginTop: "4px" }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Results table */}
          <div style={{ background: "#fff", borderRadius: "14px", border: "1px solid var(--border)", overflow: "hidden" }}>
            <div style={{ padding: "1rem 1.3rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, fontSize: "0.95rem", color: "var(--navy)" }}>{selectedSem}</h3>
              <span style={{ fontSize: "0.8rem", color: "var(--muted-foreground)" }}>{results.length} courses</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--background)" }}>
                    {["Course", "Code", "Credits", "Grade", "Remark"].map((h) => (
                      <th key={h} style={{ padding: "0.7rem 1rem", textAlign: "left", fontSize: "0.78rem", fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => {
                    const gc = gradeColor(r.grade);
                    return (
                      <tr key={i} style={{ borderTop: "1px solid var(--border)" }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "var(--background)")}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "")}
                      >
                        <td style={{ padding: "0.85rem 1rem", fontSize: "0.9rem", fontWeight: 500 }}>{r.course}</td>
                        <td style={{ padding: "0.85rem 1rem", fontSize: "0.82rem", fontFamily: "'JetBrains Mono', monospace", color: "var(--muted-foreground)" }}>{r.code}</td>
                        <td style={{ padding: "0.85rem 1rem", textAlign: "center", fontSize: "0.88rem" }}>{r.credit}</td>
                        <td style={{ padding: "0.85rem 1rem" }}>
                          <span style={{ background: gc.bg, color: gc.text, padding: "3px 10px", borderRadius: "50px", fontSize: "0.82rem", fontWeight: 700 }}>
                            {r.grade}
                          </span>
                        </td>
                        <td style={{ padding: "0.85rem 1rem", color: "#15803d", fontSize: "0.85rem", fontWeight: 600 }}>{r.remark}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem" }}>
            * Results are official and generated from the BTI Academic Records System. Download in CSV format for your records.
          </p>
        </>
      )}
    </div>
  );
}
