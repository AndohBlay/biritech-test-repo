import { useEffect, useState } from "react";
import { toast } from "../../lib/toast";
import {
  fetchAssignedPlacement,
  fetchLatestSelfPlacementRequest,
  submitSelfPlacementRequest,
  type PlacementRecord,
  type SelfPlacementFormValues,
  type SelfPlacementRequestRecord,
} from "../../lib/placements";

interface Student {
  id: string;
  name: string;
  program: string;
  year: number;
}

const emptySelfForm: SelfPlacementFormValues = {
  company: "",
  location: "",
  department: "",
  supervisorName: "",
  supervisorEmail: "",
  supervisorPhone: "",
  startDate: "",
  endDate: "",
  reason: "",
};

function downloadLetter(student: Student, placement: PlacementRecord) {
  const content = `
BIRI TECHNICAL INSTITUTE
INDUSTRIAL ATTACHMENT PLACEMENT LETTER

To Whom It May Concern,

This is to certify that ${student.name} (Index No: ${student.id}) is a bonafide student
of Biri Technical Institute, currently pursuing ${student.program}, Year ${student.year}.

The student has been placed at:

Company: ${placement.company}
Department: ${placement.department}
Location: ${placement.location}
Duration: ${placement.duration}
Industrial Supervisor: ${placement.supervisor}

This attachment is a partial requirement for the completion of the student's programme.
We kindly request that your esteemed organisation grants this student the opportunity
to learn and contribute to your operations.

Yours sincerely,

Biri Technical Institute
`.trim();
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `BTI_Placement_Letter_${student.id.replace(/\//g, "_")}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  toast("Placement letter downloaded", "⬇");
}

export default function PlacementPage({ student }: { student: Student }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [placement, setPlacement] = useState<PlacementRecord | undefined>(undefined);
  const [selfRequest, setSelfRequest] = useState<SelfPlacementRequestRecord | undefined>(undefined);

  const [showSelfPlacement, setShowSelfPlacement] = useState(false);
  const [selfForm, setSelfForm] = useState<SelfPlacementFormValues>(emptySelfForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([fetchAssignedPlacement(student.id), fetchLatestSelfPlacementRequest(student.id)])
      .then(([assigned, request]) => {
        if (cancelled) return;
        setPlacement(assigned);
        setSelfRequest(request);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load placement details.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [student.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitSelfPlacementRequest(student.id, selfForm);
      const request = await fetchLatestSelfPlacementRequest(student.id);
      setSelfRequest(request);
      setShowSelfPlacement(false);
      setSelfForm(emptySelfForm);
      toast("Self-placement request sent for lecturer approval", "📨");
    } catch (submitError) {
      toast(submitError instanceof Error ? submitError.message : "Unable to submit request.", "!");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>Loading placement details…</div>;
  }

  if (error) {
    return (
      <div style={{
        background: "#fff1f1", border: "1px solid #fca5a5", color: "#dc2626",
        borderRadius: "10px", padding: "1rem 1.2rem", fontSize: "0.9rem",
      }}>
        {error}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h2 style={{ color: "var(--navy)", margin: 0 }}>Attachment & Placement</h2>
        <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: "0.88rem" }}>
          Industrial attachment placements are assigned by your lecturer. You may also submit a self-placement request.
        </p>
      </div>

      {placement ? (
        <>
          {/* Status banner */}
          <div style={{
            background: "linear-gradient(120deg, #0a5a2f 0%, #16803d 100%)",
            borderRadius: "14px", padding: "1.3rem 1.5rem",
            display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap",
          }}>
            <div style={{ fontSize: "2rem" }}>✅</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>Placement {placement.status}</div>
              <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.85rem" }}>Your industrial attachment has been assigned by your lecturer.</div>
            </div>
            <button
              onClick={() => downloadLetter(student, placement)}
              style={{
                background: "#fff", color: "#0a5a2f",
                border: "none", padding: "0.6rem 1.2rem",
                borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontWeight: 700, fontSize: "0.85rem",
              }}
            >
              ⬇ Download Letter
            </button>
          </div>

          {/* Placement details */}
          <div style={{ background: "#fff", borderRadius: "14px", border: "1px solid var(--border)", overflow: "hidden" }}>
            <div style={{ background: "var(--navy)", padding: "1rem 1.3rem" }}>
              <h3 style={{ color: "#fff", margin: 0, fontSize: "1rem" }}>Assigned Placement Details</h3>
            </div>
            <div className="grid-2" style={{ padding: "1.3rem", gap: "1rem" }}>
              {[
                { label: "Company", value: placement.company, icon: "🏢" },
                { label: "Department", value: placement.department, icon: "🏭" },
                { label: "Location", value: placement.location, icon: "📍" },
                { label: "Duration", value: placement.duration, icon: "📅" },
                { label: "Industrial Supervisor", value: placement.supervisor, icon: "👔" },
                { label: "Supervisor Contact", value: placement.supervisorPhone, icon: "📞" },
                { label: "Supervisor Email", value: placement.supervisorEmail, icon: "📧" },
                { label: "Status", value: placement.status, icon: "✅", highlight: true },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "1rem", marginTop: "2px" }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{item.label}</div>
                    <div style={{
                      fontSize: "0.9rem", fontWeight: 600,
                      color: item.highlight ? "#15803d" : "var(--foreground)",
                      marginTop: "2px",
                    }}>
                      {item.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {placement.remarks && (
              <div style={{ padding: "1rem 1.3rem", borderTop: "1px solid var(--border)", background: "var(--background)" }}>
                <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "4px" }}>Remarks from Lecturer</div>
                <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--foreground)" }}>{placement.remarks}</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <div style={{
          background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "14px",
          padding: "1.3rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap",
        }}>
          <div style={{ fontSize: "2rem" }}>⏳</div>
          <div>
            <div style={{ color: "#92400e", fontWeight: 700, fontSize: "1rem" }}>No Placement Assigned Yet</div>
            <div style={{ color: "#a16207", fontSize: "0.85rem" }}>Your lecturer hasn't assigned an industrial attachment placement yet. You can submit a self-placement request below.</div>
          </div>
        </div>
      )}

      {/* Self-placement section */}
      <div style={{ background: "#fff", borderRadius: "14px", border: "1px solid var(--border)", padding: "1.3rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: selfRequest || showSelfPlacement ? "1.2rem" : 0 }}>
          <div>
            <h3 style={{ margin: "0 0 4px", color: "var(--navy)" }}>Self-Placement Request</h3>
            <p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: "0.85rem" }}>
              Found your own placement? Submit a request for lecturer approval.
            </p>
          </div>
          {!selfRequest && (
            <button
              onClick={() => setShowSelfPlacement(!showSelfPlacement)}
              style={{
                background: showSelfPlacement ? "var(--muted)" : "var(--gold)",
                color: showSelfPlacement ? "var(--muted-foreground)" : "var(--navy)",
                border: "none", padding: "0.6rem 1.2rem",
                borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontWeight: 700, fontSize: "0.88rem",
              }}
            >
              {showSelfPlacement ? "Cancel" : "Request Self-Placement"}
            </button>
          )}
        </div>

        {selfRequest && (
          <div style={{
            background: selfRequest.status === "Approved" ? "#f0fdf4" : selfRequest.status === "Rejected" ? "#fff1f1" : "#eff6ff",
            border: `1px solid ${selfRequest.status === "Approved" ? "#bbf7d0" : selfRequest.status === "Rejected" ? "#fca5a5" : "#bfdbfe"}`,
            borderRadius: "10px", padding: "1rem",
            display: "flex", gap: "10px", alignItems: "flex-start",
          }}>
            <span style={{ fontSize: "1.2rem" }}>{selfRequest.status === "Approved" ? "✅" : selfRequest.status === "Rejected" ? "❌" : "⏳"}</span>
            <div>
              <div style={{ fontWeight: 700, color: "#1d4ed8", fontSize: "0.9rem" }}>
                {selfRequest.status === "Pending" ? "Request Submitted — Awaiting Approval" : `Request ${selfRequest.status}`}
              </div>
              <div style={{ color: "#3b82f6", fontSize: "0.83rem", marginTop: "2px" }}>
                Your self-placement request for {selfRequest.company} is {selfRequest.status.toLowerCase()}.
              </div>
            </div>
          </div>
        )}

        {showSelfPlacement && !selfRequest && (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px", padding: "0.8rem 1rem", fontSize: "0.83rem", color: "#92400e" }}>
              ⚠️ Self-placements require approval from your assigned lecturer before they become active. Your current lecturer-assigned placement remains active in the meantime.
            </div>
            <div className="grid-2" style={{ gap: "1rem" }}>
              {[
                { label: "Company Name", key: "company", placeholder: "e.g. Volta River Authority" },
                { label: "Location", key: "location", placeholder: "e.g. Akosombo, E/R" },
                { label: "Department", key: "department", placeholder: "e.g. Civil Engineering Dept." },
                { label: "Supervisor Name", key: "supervisorName", placeholder: "Eng. John Doe" },
                { label: "Supervisor Email", key: "supervisorEmail", placeholder: "j.doe@company.com" },
                { label: "Supervisor Phone", key: "supervisorPhone", placeholder: "+233 20 000 0000" },
                { label: "Start Date", key: "startDate", placeholder: "" },
                { label: "End Date", key: "endDate", placeholder: "" },
              ].map((field) => (
                <div key={field.key}>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "5px", color: "var(--foreground)" }}>
                    {field.label} *
                  </label>
                  <input
                    type={field.key.includes("Date") ? "date" : "text"}
                    required
                    placeholder={field.placeholder}
                    value={selfForm[field.key as keyof SelfPlacementFormValues]}
                    onChange={(e) => setSelfForm({ ...selfForm, [field.key]: e.target.value })}
                    style={{
                      width: "100%", padding: "0.65rem 0.9rem",
                      border: "1.5px solid var(--border)", borderRadius: "8px",
                      fontSize: "0.88rem", fontFamily: "inherit", outline: "none",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--navy)")}
                    onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                  />
                </div>
              ))}
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "5px", color: "var(--foreground)" }}>
                Reason for Self-Placement *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Explain why you are requesting a self-placement (e.g. family proximity, specialized experience, confirmed offer)..."
                value={selfForm.reason}
                onChange={(e) => setSelfForm({ ...selfForm, reason: e.target.value })}
                style={{
                  width: "100%", padding: "0.65rem 0.9rem",
                  border: "1.5px solid var(--border)", borderRadius: "8px",
                  fontSize: "0.88rem", fontFamily: "inherit", outline: "none", resize: "vertical",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--navy)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              style={{
                background: submitting ? "var(--muted)" : "var(--navy)",
                color: submitting ? "var(--muted-foreground)" : "#fff",
                border: "none", padding: "0.75rem",
                borderRadius: "10px", cursor: submitting ? "not-allowed" : "pointer",
                fontFamily: "inherit", fontWeight: 700, fontSize: "0.95rem",
              }}
            >
              {submitting ? "Submitting…" : "Submit for Lecturer Approval"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
