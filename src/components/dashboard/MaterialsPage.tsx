import { useEffect, useMemo, useState } from "react";
import { toast } from "../../lib/toast";
import { fetchMaterials, type MaterialRecord } from "../../lib/materials";

function downloadMaterial(material: MaterialRecord) {
  const a = document.createElement("a");
  a.href = material.fileUrl;
  a.download = material.title.replace(/[^a-z0-9]/gi, "_");
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.click();
  toast(`Downloading "${material.title}"`, "⬇");
}

export default function MaterialsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchMaterials()
      .then((data) => {
        if (!cancelled) setMaterials(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load reading materials.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => ["All", ...Array.from(new Set(materials.map((m) => m.category)))], [materials]);

  const filtered = materials.filter((m) =>
    (filter === "All" || m.category === filter) &&
    (m.title.toLowerCase().includes(search.toLowerCase()) || m.course.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h2 style={{ color: "var(--navy)", margin: 0 }}>Reading Materials</h2>
        <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: "0.88rem" }}>
          Course notes, textbooks, and lecture slides from your lecturers
        </p>
      </div>

      {/* Search + filter */}
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search materials..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1, minWidth: "200px", padding: "0.65rem 1rem",
            border: "1.5px solid var(--border)", borderRadius: "10px",
            fontSize: "0.9rem", fontFamily: "inherit", outline: "none",
            background: "#fff",
          }}
          onFocus={(e) => (e.target.style.borderColor = "var(--navy)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              style={{
                padding: "0.45rem 0.9rem",
                borderRadius: "50px",
                border: "1.5px solid",
                borderColor: filter === c ? "var(--navy)" : "var(--border)",
                background: filter === c ? "var(--navy)" : "#fff",
                color: filter === c ? "#fff" : "var(--muted-foreground)",
                fontFamily: "inherit", fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", transition: "all 0.15s",
                whiteSpace: "nowrap",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
          Loading materials…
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

      {!loading && !error && (
        <>
          {/* Materials grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
            {filtered.map((m) => (
              <div
                key={m.id}
                style={{
                  background: "#fff", borderRadius: "14px",
                  border: "1px solid var(--border)",
                  padding: "1.2rem",
                  display: "flex", flexDirection: "column", gap: "0.75rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: "10px",
                    background: "var(--navy-pale)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "1.2rem", flexShrink: 0,
                  }}>
                    📄
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--foreground)", lineHeight: 1.3 }}>{m.title}</div>
                    <div style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", marginTop: "3px" }}>{m.course} · {m.lecturer}</div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <span style={{ background: "var(--navy-pale)", color: "var(--navy)", padding: "2px 8px", borderRadius: "50px", fontSize: "0.72rem", fontWeight: 700 }}>
                    {m.type}
                  </span>
                  <span style={{ background: "#f1f5f9", color: "var(--muted-foreground)", padding: "2px 8px", borderRadius: "50px", fontSize: "0.72rem" }}>
                    {m.size}
                  </span>
                  <span style={{ background: "#f1f5f9", color: "var(--muted-foreground)", padding: "2px 8px", borderRadius: "50px", fontSize: "0.72rem" }}>
                    {m.date}
                  </span>
                </div>

                <button
                  onClick={() => downloadMaterial(m)}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                    background: "var(--navy)", color: "#fff",
                    border: "none", padding: "0.55rem",
                    borderRadius: "8px", cursor: "pointer",
                    fontFamily: "inherit", fontWeight: 700, fontSize: "0.84rem",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "var(--navy-mid)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "var(--navy)")}
                >
                  ⬇ Download
                </button>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📭</div>
              <div>{materials.length === 0 ? "No reading materials have been published yet." : "No materials found for your search."}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
