import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import OverviewPage from "./dashboard/OverviewPage";
import ResultsPage from "./dashboard/ResultsPage";
import MaterialsPage from "./dashboard/MaterialsPage";
import PlacementPage from "./dashboard/PlacementPage";
import SettingsPage from "./dashboard/SettingsPage";
import { changeStudentPassword } from "../lib/students";
import biriLogo from "../assets/biriogo.jpg";
import homeIcon from "../assets/icons/home.png";
import notificationIcon from "../assets/icons/notification.png";
import signOutIcon from "../assets/icons/sign-out.png";
import gearIcon from "../assets/icons/gear.png";

// Inline line-art icons for nav items without a matching uploaded asset,
// hand-drawn to sit alongside the icons8-style PNGs above (thin stroke,
// rounded joins, no fill) so nothing in the sidebar reads as a mismatched emoji.
function ChartIcon({ style }: { style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} style={style} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="20" x2="20" y2="20" />
      <rect x="6" y="12" width="3" height="8" />
      <rect x="14" y="8" width="3" height="12" />
      <rect x="10" y="4" width="3" height="16" />
    </svg>
  );
}
function BookIcon({ style }: { style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} style={style} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5C4 4.67 4.67 4 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z" />
      <path d="M20 5.5c0-.83-.67-1.5-1.5-1.5H12v16h6.5c.83 0 1.5-.67 1.5-1.5v-13Z" />
    </svg>
  );
}
function BuildingIcon({ style }: { style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} style={style} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="9" width="7" height="11" />
      <rect x="13" y="4" width="7" height="16" />
      <line x1="6.5" y1="12" x2="6.5" y2="12" />
      <line x1="8.5" y1="12" x2="8.5" y2="12" />
      <line x1="15.5" y1="7" x2="15.5" y2="7" />
      <line x1="17.5" y1="7" x2="17.5" y2="7" />
      <line x1="15.5" y1="11" x2="15.5" y2="11" />
      <line x1="17.5" y1="11" x2="17.5" y2="11" />
    </svg>
  );
}

interface Student {
  id: string;
  name: string;
  program: string;
  year: number;
  avatarUrl?: string;
  mustChangePassword?: boolean;
}

interface DashboardProps {
  student: Student;
  onLogout: () => void;
}

const navItems = [
  { id: "overview", label: "Dashboard", icon: "home" },
  { id: "results", label: "Academic Results", icon: "chart" },
  { id: "materials", label: "Reading Materials", icon: "book" },
  { id: "placement", label: "Attachment & Placement", icon: "building" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function NavIcon({ type, style }: { type: string; style?: React.CSSProperties }) {
  switch (type) {
    case "home":
      return <img src={homeIcon} alt="" style={style} />;
    case "chart":
      return <ChartIcon style={style} />;
    case "book":
      return <BookIcon style={style} />;
    case "building":
      return <BuildingIcon style={style} />;
    case "settings":
      return <img src={gearIcon} alt="" style={style} />;
    default:
      return null;
  }
}

export default function Dashboard({ student, onLogout }: DashboardProps) {
  const [active, setActive] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profile, setProfile] = useState(student);
  const [passwordOpen, setPasswordOpen] = useState(student.mustChangePassword !== false);
  const sidebarRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (notifOpen) {
      gsap.fromTo(".notif-dropdown", { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
    }
  }, [notifOpen]);

  const didMount = useRef(false);

  useEffect(() => {
    // Explicit fromTo (not from()) — end values are always stated outright, so
    // this can never accidentally capture an already-hidden state as its target,
    // regardless of how many times StrictMode invokes it or what order effects run in.
    const ctx = gsap.context(() => {
      gsap.fromTo(sidebarRef.current, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power2.out" });
      gsap.fromTo(contentRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.15, ease: "power2.out" });
    });
    didMount.current = true;
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    // Skip on first mount — the effect above already animates contentRef in;
    // this one only handles the fade between tabs on subsequent switches.
    if (!didMount.current || !contentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(contentRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    });
    return () => ctx.revert();
  }, [active]);

  const renderPage = () => {
    switch (active) {
      case "overview": return <OverviewPage student={student} onNavigate={setActive} />;
      case "results": return <ResultsPage student={student} />;
      case "materials": return <MaterialsPage />;
      case "placement": return <PlacementPage student={student} />;
      case "settings": return <SettingsPage student={profile} onProfileUpdate={setProfile} />;
      default: return null;
    }
  };

  const handlePasswordChange = async (password: string) => {
    await changeStudentPassword(password);
    setPasswordOpen(false);
    setProfile((current) => ({ ...current, mustChangePassword: false }));
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)" }}>
      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        style={{
          width: "var(--sidebar-width)",
          background: "var(--navy)",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          zIndex: 50,
        }}
        className={`sidebar ${sidebarOpen ? "open" : ""}`}
      >
        {/* Logo */}
        <div style={{ padding: "1.5rem 1.2rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={biriLogo}
              alt="Biri Technical Institute logo"
              style={{
                width: 40, height: 40, borderRadius: "50%",
                objectFit: "cover", flexShrink: 0,
                border: "2px solid rgba(255,255,255,0.15)",
              }}
            />
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.88rem", lineHeight: 1.2 }}>Biri Technical</div>
              <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Institute</div>
            </div>
          </div>
        </div>

        {/* Student info */}
        <div style={{ padding: "1.2rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--gold), #e69500)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: "1.1rem", color: "var(--navy)",
            marginBottom: "0.75rem",
          }}>
            {profile.avatarUrl ? <img src={profile.avatarUrl} alt={`${profile.name} profile`} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} /> : profile.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.9rem" }}>{student.name}</div>
          <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", marginTop: "2px" }}>{student.id}</div>
          <div style={{
            display: "inline-block", marginTop: "8px",
            background: "rgba(240,165,0,0.15)", border: "1px solid rgba(240,165,0,0.3)",
            borderRadius: "50px", padding: "2px 10px",
            color: "var(--gold)", fontSize: "0.7rem", fontWeight: 600,
          }}>
            Year {student.year} · {student.program.split(" ").slice(0, 2).join(" ")}
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "1rem 0.75rem", display: "flex", flexDirection: "column", gap: "2px" }}>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "8px", paddingLeft: "0.5rem" }}>
            Navigation
          </div>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActive(item.id); setSidebarOpen(false); }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "0.65rem 0.9rem",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: "0.875rem",
                fontWeight: active === item.id ? 700 : 500,
                background: active === item.id ? "rgba(240,165,0,0.15)" : "transparent",
                color: active === item.id ? "var(--gold)" : "rgba(255,255,255,0.7)",
                transition: "all 0.15s",
                textAlign: "left",
                width: "100%",
                borderLeft: active === item.id ? "3px solid var(--gold)" : "3px solid transparent",
              }}
              onMouseEnter={(e) => {
                if (active !== item.id) {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
                  (e.currentTarget as HTMLButtonElement).style.color = "#fff";
                }
              }}
              onMouseLeave={(e) => {
                if (active !== item.id) {
                  (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                  (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.7)";
                }
              }}
            >
              <NavIcon
                type={item.icon}
                style={{
                  width: 18,
                  height: 18,
                  filter: "brightness(0) invert(1)",
                  opacity: active === item.id ? 1 : 0.7,
                  flexShrink: 0,
                }}
              />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "1rem 0.75rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button
            onClick={onLogout}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              width: "100%", padding: "0.65rem 0.9rem",
              borderRadius: "10px", border: "none",
              background: "rgba(239,68,68,0.1)", color: "#f87171",
              cursor: "pointer", fontFamily: "inherit", fontSize: "0.875rem", fontWeight: 600,
            }}
          >
            <span><img src={signOutIcon} alt="" style={{ width: 16, height: 16, filter: "brightness(0) invert(1)", opacity: 0.85 }} /></span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          background: "#fff",
          borderBottom: "1px solid var(--border)",
          padding: "0 1.5rem",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 40,
          gap: "1rem",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                display: "none",
                background: "none", border: "none",
                fontSize: "1.3rem", cursor: "pointer",
                color: "var(--navy)",
              }}
            >
              ☰
            </button>
            <div>
              <h2 style={{ fontSize: "1.1rem", color: "var(--navy)", fontWeight: 700, margin: 0 }}>
                {navItems.find((n) => n.id === active)?.label}
              </h2>
              <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", margin: 0 }}>
                {new Date().toLocaleDateString("en-GH", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div className="semester-pill" style={{
              padding: "0.35rem 0.8rem",
              background: "var(--navy-pale)",
              borderRadius: "50px",
              color: "var(--navy)",
              fontSize: "0.8rem",
              fontWeight: 600,
            }}>
              Semester 2, 2023/24
            </div>

            {/* Notifications */}
            <div ref={notifRef} style={{ position: "relative" }}>
              <button
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                style={{
                  position: "relative",
                  width: 36, height: 36,
                  borderRadius: "50%",
                  background: notifOpen ? "var(--navy-pale)" : "transparent",
                  border: "1px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", fontSize: "1rem",
                }}
              >
                <img src={notificationIcon} alt="Notifications" style={{ width: 18, height: 18, opacity: 0.75 }} />
              </button>
              {notifOpen && (
                <div className="notif-dropdown">
                  <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid var(--border)", fontWeight: 700, color: "var(--navy)", fontSize: "0.9rem" }}>
                    Notifications
                  </div>
                  <div style={{ padding: "1.1rem", color: "var(--muted-foreground)", fontSize: "0.85rem", lineHeight: 1.5 }}>
                    No notifications have been published yet.
                  </div>
                </div>
              )}
            </div>

            <div style={{
              width: 36, height: 36,
              borderRadius: "50%",
              background: "var(--navy)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: "0.75rem", color: "var(--gold)",
              flexShrink: 0,
            }}>
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt={`${profile.name} profile`} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} /> : profile.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div ref={contentRef} style={{ flex: 1, padding: "1.5rem", overflowY: "auto" }}>
          {renderPage()}
        </div>
      </div>

      {passwordOpen && <PasswordChangeModal onSubmit={handlePasswordChange} />}

      <style>{`
        @media (max-width: 768px) {
          .sidebar {
            position: fixed !important;
            left: -260px;
            transition: left 0.3s ease;
          }
          .sidebar.open {
            left: 0 !important;
          }
          .mobile-menu-btn {
            display: block !important;
          }
        }
        @media (max-width: 560px) {
          .semester-pill { display: none !important; }
        }
      `}</style>
    </div>
  );
}

function PasswordChangeModal({ onSubmit }: { onSubmit: (password: string) => Promise<void> }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setSaving(true);
    try {
      await onSubmit(password);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to change password.");
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(13,43,110,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: "430px", background: "#fff", borderRadius: "14px", padding: "1.6rem", boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }}>
        <h2 style={{ color: "var(--navy)", margin: "0 0 0.5rem", fontSize: "1.25rem" }}>Change your password</h2>
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.86rem", lineHeight: 1.5, margin: "0 0 1.2rem" }}>This is your first login. Set a new private password before continuing.</p>
        <input type="password" required minLength={8} placeholder="New password" value={password} onChange={(event) => setPassword(event.target.value)} style={passwordInputStyle} />
        <input type="password" required minLength={8} placeholder="Confirm new password" value={confirm} onChange={(event) => setConfirm(event.target.value)} style={{ ...passwordInputStyle, marginTop: "0.75rem" }} />
        {error && <p style={{ color: "#dc2626", fontSize: "0.82rem", margin: "0.75rem 0 0" }}>{error}</p>}
        <button type="submit" disabled={saving} style={{ width: "100%", marginTop: "1.2rem", border: "none", borderRadius: "9px", padding: "0.75rem", background: saving ? "var(--muted)" : "var(--navy)", color: saving ? "var(--muted-foreground)" : "#fff", fontFamily: "inherit", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>{saving ? "Saving..." : "Set new password"}</button>
      </form>
    </div>
  );
}

const passwordInputStyle: React.CSSProperties = { width: "100%", border: "1.5px solid var(--border)", borderRadius: "9px", padding: "0.75rem", fontFamily: "inherit", fontSize: "0.9rem", outline: "none" };
