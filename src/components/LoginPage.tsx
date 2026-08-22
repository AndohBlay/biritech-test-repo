import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { toast } from "../lib/toast";
import { authenticate } from "../lib/students";
import electricianPhoto from "../assets/photos/electrician.jpg";
import biriLogo from "../assets/biriogo.jpg";
import eyeIcon from "../assets/icons/eye.png";

interface LoginPageProps {
  onLogin: (student: object) => void;
  onNavigate: (page: string) => void;
}

export default function LoginPage({ onLogin, onNavigate }: LoginPageProps) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // gsap.context + ctx.revert() on cleanup is required here: React.StrictMode
    // double-invokes this effect on mount, and a bare gsap.from() would let the
    // second call capture the first call's already-hidden state as its target,
    // permanently freezing the form at opacity:0. Reverting between runs avoids that.
    const ctx = gsap.context(() => {
      gsap.fromTo(cardRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" });
      gsap.fromTo(panelRef.current, { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out" });
      gsap.fromTo(".login-visual-content", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, delay: 0.3, ease: "power3.out" });
    }, wrapperRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (forgotOpen && modalRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          modalRef.current,
          { y: 20, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }
        );
      });
      return () => ctx.revert();
    }
  }, [forgotOpen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    try {
      const student = await authenticate(id, password);
      if (student) {
        toast(`Welcome back, ${student.name.split(" ")[0]}!`, "👋");
        onLogin(student);
      } else {
        setError("Invalid Student ID or password.");
        gsap.from(".error-msg", { x: -8, duration: 0.15, repeat: 3, yoyo: true });
      }
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to connect to the student portal. Please try again.");
      gsap.from(".error-msg", { x: -8, duration: 0.15, repeat: 3, yoyo: true });
    }
    setLoading(false);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSent(true);
    toast("Password reset link sent — check your inbox", "📧");
  };

  const closeForgot = () => {
    setForgotOpen(false);
    setForgotSent(false);
    setForgotEmail("");
  };

  return (
    <div
      ref={wrapperRef}
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "var(--navy)",
      }}
    >
      {/* Left: visual brand panel (hidden on mobile via CSS) */}
      <div
        ref={panelRef}
        className="login-visual-panel"
        style={{
          flex: "1 1 46%",
          position: "relative",
          overflow: "hidden",
          minHeight: "100vh",
        }}
      >
        <img
          src={electricianPhoto}
          alt="Biri Technical Institute student working on an electrical control panel"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
        {/* Solid, crisp overlay for legible text — no blur filters used */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(13,43,110,0.88) 0%, rgba(13,43,110,0.65) 45%, rgba(10,32,80,0.94) 100%)",
          }}
        />
        <div
          className="login-visual-content"
          style={{
            position: "relative",
            zIndex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "2.5rem",
          }}
        >
          <button
            onClick={() => onNavigate("landing")}
            style={{ display: "flex", alignItems: "center", gap: "10px", background: "transparent", border: "none", cursor: "pointer" }}
          >
            <div style={{ width: 42, height: 42, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: "2px solid rgba(255,255,255,0.2)" }}>
              <img src={biriLogo} alt="Biri Technical Institute logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem" }}>Biri Technical Institute</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Central Region, Ghana</div>
            </div>
          </button>

          <div style={{ maxWidth: "420px" }}>
            <div
              style={{
                display: "inline-flex", alignItems: "center", gap: "8px",
                background: "rgba(240,165,0,0.15)", border: "1px solid rgba(240,165,0,0.35)",
                borderRadius: "50px", padding: "0.35rem 1rem", marginBottom: "1.2rem",
              }}
            >
              <span style={{ width: 24, height: 2, background: "var(--gold)", display: "inline-block" }} />
              <span style={{ color: "var(--gold)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Student Resource Portal
              </span>
            </div>
            <h1 className="font-serif" style={{ color: "#fff", fontSize: "clamp(1.9rem, 3vw, 2.5rem)", lineHeight: 1.2, marginBottom: "1rem" }}>
              Skilled hands. Sharp minds. One portal.
            </h1>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.95rem", lineHeight: 1.7 }}>
              Sign in to view your results, coursework, and attachment placement — everything
              you need for your technical training journey, in one secure place.
            </p>
          </div>

          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            {["🔒 Secure Portal", "⚡ Instant Results", "📁 Always Updated"].map((t) => (
              <span key={t} style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.82rem" }}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right: login form panel */}
      <div
        className="login-form-panel"
        style={{
          flex: "1 1 54%",
          maxWidth: "640px",
          background: "#f7f9fd",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2.5rem 2rem",
          position: "relative",
        }}
      >
        {/* Mobile-only top bar (visual panel is hidden below 900px) */}
        <div className="login-mobile-topbar" style={{ display: "none", position: "absolute", top: 0, left: 0, right: 0, padding: "1.25rem 1.5rem" }}>
          <button
            onClick={() => onNavigate("landing")}
            style={{ display: "flex", alignItems: "center", gap: "10px", background: "transparent", border: "none", cursor: "pointer" }}
          >
            <div style={{ width: 38, height: 38, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: "2px solid var(--border)" }}>
              <img src={biriLogo} alt="Biri Technical Institute logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ color: "var(--navy)", fontWeight: 700, fontSize: "0.9rem" }}>Biri Technical Institute</div>
              <div style={{ color: "var(--muted-foreground)", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Central Region, Ghana</div>
            </div>
          </button>
        </div>

        <div ref={cardRef} style={{ width: "100%", maxWidth: "400px" }}>
          <>
              <div style={{ marginBottom: "2rem" }}>
                <h2 style={{ color: "var(--navy)", fontSize: "1.6rem", marginBottom: "0.4rem" }}>Welcome back</h2>
                <p style={{ color: "var(--muted-foreground)", fontSize: "0.9rem" }}>Enter your credentials to access your dashboard</p>
              </div>

              <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 600, marginBottom: "6px", color: "var(--foreground)" }}>
                    Student ID
                  </label>
                  <input
                    type="text"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    placeholder="e.g. CHT-2-0001"
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid var(--border)",
                      fontSize: "0.92rem",
                      outline: "none",
                      transition: "border-color 0.2s",
                      fontFamily: "inherit",
                      background: "#fff",
                      color: "var(--foreground)",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--navy)")}
                    onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 600, marginBottom: "6px", color: "var(--foreground)" }}>
                    Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      style={{
                        width: "100%",
                        padding: "0.75rem 2.8rem 0.75rem 1rem",
                        borderRadius: "10px",
                        border: "1.5px solid var(--border)",
                        fontSize: "0.92rem",
                        outline: "none",
                        transition: "border-color 0.2s",
                        fontFamily: "inherit",
                        background: "#fff",
                        color: "var(--foreground)",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "var(--navy)")}
                      onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                      style={{
                        position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)",
                        background: "none", border: "none", cursor: "pointer", color: "var(--muted-foreground)",
                        fontSize: "1rem",
                      }}
                    >
                      <img src={eyeIcon} alt="" style={{ width: 17, height: 17, opacity: showPass ? 0.85 : 0.45 }} />
                    </button>
                  </div>
                </div>

                <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", marginTop: "-0.5rem" }}>
                  First-time password: <strong>your Student ID</strong>
                </p>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", cursor: "pointer", color: "var(--foreground)" }}>
                    <input type="checkbox" checked={showPass} onChange={() => setShowPass(!showPass)} />
                    Show Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    style={{ color: "var(--navy)", fontSize: "0.85rem", fontWeight: 600, background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "inherit" }}
                  >
                    Forgot Password?
                  </button>
                </div>

                {error && (
                  <div className="error-msg" style={{
                    background: "#fff1f1", border: "1px solid #fca5a5",
                    color: "#dc2626", borderRadius: "8px", padding: "0.65rem 0.9rem",
                    fontSize: "0.85rem",
                  }}>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: loading ? "var(--muted)" : "var(--navy)",
                    color: loading ? "var(--muted-foreground)" : "#fff",
                    border: "none",
                    padding: "0.85rem",
                    borderRadius: "10px",
                    fontWeight: 700,
                    fontSize: "1rem",
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "background 0.2s",
                    fontFamily: "inherit",
                  }}
                >
                  {loading ? "Authenticating..." : "Login Account"}
                </button>

                <p style={{ textAlign: "center", fontSize: "0.85rem", color: "var(--muted-foreground)", margin: 0 }}>
                  Your Student ID is assigned by the administration.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    window.location.hash = "#student-guide";
                    onNavigate("landing");
                  }}
                  style={{
                    background: "transparent",
                    border: "2px solid var(--navy)",
                    color: "var(--navy)",
                    padding: "0.7rem",
                    borderRadius: "10px",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    textAlign: "center",
                  }}
                >
                  STUDENT GUIDE
                </button>
              </form>
          </>
        </div>

        <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", marginTop: "2rem" }}>
          © 2024 Biri Technical Institute · Central Region, Ghana
        </p>
      </div>

      {/* Forgot password modal */}
      {forgotOpen && (
        <div
          onClick={closeForgot}
          style={{
            position: "fixed", inset: 0, background: "rgba(13,43,110,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 300, padding: "1.5rem",
          }}
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: "16px", padding: "2rem",
              width: "100%", maxWidth: "420px", boxShadow: "0 32px 80px rgba(0,0,0,0.35)",
            }}
          >
            {!forgotSent ? (
              <>
                <h3 style={{ color: "var(--navy)", margin: "0 0 0.4rem" }}>Reset your password</h3>
                <p style={{ color: "var(--muted-foreground)", fontSize: "0.88rem", margin: "0 0 1.4rem" }}>
                  Enter the email linked to your student account and we'll send a reset link.
                </p>
                <form onSubmit={handleForgotSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <input
                    type="email"
                    required
                    placeholder="you@student.biri.edu.gh"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    style={{
                      width: "100%", padding: "0.75rem 1rem", borderRadius: "10px",
                      border: "1.5px solid var(--border)", fontSize: "0.92rem", outline: "none",
                      fontFamily: "inherit",
                    }}
                  />
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      type="button"
                      onClick={closeForgot}
                      style={{
                        flex: 1, background: "var(--muted)", color: "var(--foreground)",
                        border: "none", padding: "0.75rem", borderRadius: "10px",
                        fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        flex: 1, background: "var(--navy)", color: "#fff",
                        border: "none", padding: "0.75rem", borderRadius: "10px",
                        fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      Send Link
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "0.5rem 0" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>📧</div>
                <h3 style={{ color: "var(--navy)", margin: "0 0 0.4rem" }}>Check your inbox</h3>
                <p style={{ color: "var(--muted-foreground)", fontSize: "0.88rem", margin: "0 0 1.4rem" }}>
                  If an account exists for <strong>{forgotEmail}</strong>, a reset link is on its way.
                </p>
                <button
                  onClick={closeForgot}
                  style={{
                    background: "var(--navy)", color: "#fff", border: "none",
                    padding: "0.7rem 1.5rem", borderRadius: "10px",
                    fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit",
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .login-mobile-topbar { display: block !important; }
          .login-form-panel { padding-top: 5.5rem !important; }
        }
      `}</style>
    </div>
  );
}
