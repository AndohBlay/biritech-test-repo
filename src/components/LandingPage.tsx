import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import electricianPhoto from "../assets/photos/electrician.jpg";
import weldingPhoto from "../assets/photos/welding.jpg";
import plumbingPhoto from "../assets/photos/plumbing.jpg";
import automationPhoto from "../assets/photos/female-electrician.jpg";
import biriLogo from "../assets/biriogo.jpg";

gsap.registerPlugin(ScrollTrigger);

const programs = [
  {
    img: electricianPhoto,
    title: "Electrical Engineering Technology",
    desc: "Panel wiring, motor control, and power distribution — hands-on from day one.",
  },
  {
    img: weldingPhoto,
    title: "Welding & Fabrication",
    desc: "MIG, TIG, and arc welding practice on real workshop floor equipment.",
  },
  {
    img: plumbingPhoto,
    title: "Plumbing & Building Services",
    desc: "Pipefitting, fixture installation, and residential systems training.",
  },
  {
    img: automationPhoto,
    title: "Industrial Automation & Controls",
    desc: "Control cabinets, PLCs, and technical audits for modern industry.",
  },
];

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 2.4,
            ease: "power2.out",
            onUpdate: () => setCount(Math.floor(obj.val)),
          });
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

const features = [
  {
    icon: "results",
    title: "Academic Results",
    desc: "Access and download your semester results, transcripts, and grade reports instantly.",
  },
  {
    icon: "materials",
    title: "Reading Materials",
    desc: "Course notes, textbooks, and lecture slides curated by your lecturers.",
  },
  {
    icon: "placement",
    title: "Attachment & Placement",
    desc: "View your industrial attachment placement or submit a self-placement request.",
  },
];

const schoolStory = [
  { img: electricianPhoto, title: "Training for real work", text: "Biri Technical Institute connects classroom learning with practical workshop experience, so students build confidence with tools, systems, and safety procedures." },
  { img: weldingPhoto, title: "A culture of making", text: "Across engineering and building trades, learners are encouraged to test ideas, solve practical problems, and take pride in the quality of what they create." },
  { img: plumbingPhoto, title: "Skills for communities", text: "Our programmes develop technicians who can contribute to reliable homes, services, infrastructure, and industry in Biri and beyond." },
  { img: automationPhoto, title: "Ready for what is next", text: "With a focus on modern equipment, technical discipline, and workplace readiness, the institute prepares students for changing industries." },
];

function FeatureIcon({ type }: { type: string }) {
  const paths: Record<string, string> = {
    results: "M4 19V5m0 14h16M8 16v-5m4 5V7m4 9v-8",
    materials: "M4 5.5C4 4.7 4.7 4 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5v-13ZM20 5.5C20 4.7 19.3 4 18.5 4H12v16h6.5c.8 0 1.5-.7 1.5-1.5v-13Z",
    placement: "M4 20h16M6 20V9h5v11m2 0V4h5v16M8 12h1m5-5h1m-1 4h1",
  };
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[type]} /></svg>;
}

const faqs = [
  {
    q: "How do I access my student account?",
    a: "Log in using your assigned Student ID as both your username and first-time password. You must change the password immediately after your first login.",
  },
  {
    q: "Where can I find my academic results?",
    a: "After logging in, navigate to 'Academic Results' in your dashboard sidebar. Results are posted within 72 hours of grading.",
  },
  {
    q: "How does industrial attachment placement work?",
    a: "Lecturers assign placements directly. You may also submit a self-placement request which requires lecturer approval before it becomes active.",
  },
  {
    q: "Can I download my documents?",
    a: "Yes — results, reading materials, and placement letters are all available as PDF downloads from their respective sections.",
  },
];

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-tag", { y: 20, opacity: 0, duration: 0.6, delay: 0.2 });
      gsap.from(".hero-heading .word", {
        yPercent: 120,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        delay: 0.3,
        ease: "power3.out",
      });
      gsap.from(".hero-sub", { y: 30, opacity: 0, duration: 0.7, delay: 0.6 });
      gsap.from(".hero-btns", { y: 20, opacity: 0, duration: 0.6, delay: 0.8 });
      gsap.from(".hero-phone", { x: 60, opacity: 0, duration: 1, delay: 0.5, ease: "power3.out" });
      gsap.from(".feature-card", {
        y: 50,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        scrollTrigger: { trigger: ".features-grid", start: "top 80%" },
      });
      gsap.from(".guide-card", {
        y: 50,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        scrollTrigger: { trigger: ".guide-grid", start: "top 80%" },
      });
      gsap.from(".about-grid article", {
        y: 35,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        scrollTrigger: { trigger: ".about-grid", start: "top 80%" },
      });
      gsap.from(".faq-section", {
        y: 40,
        opacity: 0,
        duration: 0.7,
        scrollTrigger: { trigger: ".faq-section", start: "top 85%" },
      });
      gsap.from(".program-card", {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: ".programs-grid", start: "top 82%" },
      });

      gsap.to(".hero-orb-1", { y: 26, x: 14, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".hero-orb-2", { y: -20, x: -18, duration: 7.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".hero-orb-3", { y: 16, x: -12, duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut" });

      gsap.to(".photo-track", {
        xPercent: -50,
        duration: 22,
        ease: "none",
        repeat: -1,
      });
    }, heroRef);

    if (window.location.hash === "#student-guide") {
      requestAnimationFrame(() => {
        document.getElementById("student-guide")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    return () => ctx.revert();
  }, []);

  return (
    <div ref={heroRef} style={{ minHeight: "100vh", background: "var(--background)" }}>
      {/* Navbar */}
      <nav
        style={{
          background: "var(--navy)",
          padding: "0 2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "70px",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "0 2px 20px rgba(13,43,110,0.25)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              overflow: "hidden",
              flexShrink: 0,
              border: "2px solid rgba(255,255,255,0.2)",
            }}
          >
            <img src={biriLogo} alt="Biri Technical Institute logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: "1rem", lineHeight: 1.1 }}>
              Biri Technical
            </div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.65rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Institute
            </div>
          </div>
        </div>

        {/* Desktop Nav */}
        <div style={{ display: "flex", alignItems: "center", gap: "2rem" }} className="nav-links">
          <a href="#features" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none", fontSize: "0.92rem", fontWeight: 500 }}>
            Features
          </a>
          <a href="#programs" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none", fontSize: "0.92rem", fontWeight: 500 }}>
            Programs
          </a>
          
          <a href="#faq" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none", fontSize: "0.92rem", fontWeight: 500 }}>
            FAQ
          </a>
          <button
            onClick={() => onNavigate("login")}
            style={{
              background: "var(--gold)",
              color: "var(--navy)",
              border: "none",
              padding: "0.55rem 1.4rem",
              borderRadius: "50px",
              fontWeight: 700,
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Student Login
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: "none",
            background: "transparent",
            border: "none",
            color: "#fff",
            fontSize: "1.5rem",
            cursor: "pointer",
          }}
          className="hamburger"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          style={{
            background: "var(--navy-mid)",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <a href="#features" onClick={() => setMenuOpen(false)} style={{ color: "#fff", textDecoration: "none" }}>Features</a>
          <a href="#programs" onClick={() => setMenuOpen(false)} style={{ color: "#fff", textDecoration: "none" }}>Programs</a>
          <a href="#stats" onClick={() => setMenuOpen(false)} style={{ color: "#fff", textDecoration: "none" }}>About</a>
          <a href="#faq" onClick={() => setMenuOpen(false)} style={{ color: "#fff", textDecoration: "none" }}>FAQ</a>
          <button
            onClick={() => { setMenuOpen(false); onNavigate("login"); }}
            style={{
              background: "var(--gold)",
              color: "var(--navy)",
              border: "none",
              padding: "0.7rem 1.4rem",
              borderRadius: "50px",
              fontWeight: 700,
              cursor: "pointer",
              width: "fit-content",
            }}
          >
            Student Login
          </button>
        </div>
      )}

      {/* Hero */}
      <section
        style={{
          background: "#edf2f8",
          padding: "2rem 0 1.5rem",
          position: "relative",
          overflow: "hidden",
          borderBottom: "1px solid rgba(13,43,110,0.08)",
          backgroundImage: `linear-gradient(90deg, rgba(13,43,110,0.08) 0%, rgba(13,43,110,0.05) 30%, rgba(13,43,110,0.1) 52%, rgba(13,43,110,0.12) 100%)`,
        }}
        className="hero-grid"
      >
        <div className="hero-bg" style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden", opacity: 1 }}>
          <div className="photo-track" style={{ position: "absolute", inset: 0, display: "flex", width: "200%", gap: "1rem", padding: "2rem 1rem 1rem", transform: "translateX(0)" }}>
            {[electricianPhoto, weldingPhoto, plumbingPhoto, automationPhoto, electricianPhoto, weldingPhoto, plumbingPhoto, automationPhoto].map((photo, idx) => (
              <div key={idx} style={{ width: "28%", minWidth: "260px", borderRadius: "24px", overflow: "hidden", boxShadow: "0 24px 48px rgba(15,23,42,0.14)", border: "1px solid rgba(255,255,255,0.5)", background: "#dfeaf7" }}>
                <img src={photo} alt="Biri Technical Institute workshop" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.68) 22%, rgba(255,255,255,0.54) 52%, rgba(255,255,255,0.68) 100%)" }} />
        </div>

        <div style={{ maxWidth: "1280px", width: "100%", margin: "0 auto", padding: "0 2rem", position: "relative", zIndex: 2 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.08fr 0.92fr",
              alignItems: "center",
              gap: "2rem",
              minHeight: "calc(100vh - 70px)",
              position: "relative",
            }}
          >
            <div style={{ position: "relative", zIndex: 2 }}>
              <div
                className="hero-tag"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "rgba(255,255,255,0.7)",
                  border: "1px solid rgba(255,255,255,0.7)",
                  backdropFilter: "blur(8px)",
                  borderRadius: "50px",
                  padding: "0.35rem 1rem",
                  marginBottom: "1.4rem",
                }}
              >
                <span style={{ width: 32, height: 2, background: "var(--gold)", display: "inline-block" }} />
                <span style={{ color: "var(--gold)", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                  Student Resource Portal
                </span>
              </div>

              <h1
                className="hero-heading font-serif"
                style={{
                  color: "#0d1b3e",
                  fontSize: "clamp(2.6rem, 5vw, 5rem)",
                  lineHeight: 0.95,
                  marginBottom: "1.4rem",
                  letterSpacing: "-0.06em",
                  overflow: "hidden",
                }}
              >
                <span className="word" style={{ display: "inline-block" }}>Your</span>{" "}
                <span className="word" style={{ display: "inline-block" }}>Academic</span>
                <br />
                <span className="word" style={{ display: "inline-block" }}>Success</span>{" "}
                <span className="word" style={{ color: "var(--gold)", display: "inline-block" }}>Starts</span>
                <br />
                <span className="word" style={{ color: "var(--gold)", display: "inline-block" }}>Here</span>
              </h1>

              <p
                className="hero-sub"
                style={{ color: "rgba(13,43,110,0.72)", fontSize: "1.08rem", lineHeight: 1.7, marginBottom: "2rem", maxWidth: "520px" }}
              >
                One-stop solution for academic success at Biri Technical Institute. Access grades,
                course materials, attachment placements, and manage your student account — all in one place.
              </p>

              <div className="hero-btns" style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <button
                  onClick={() => onNavigate("login")}
                  style={{
                    background: "var(--navy)",
                    color: "#fff",
                    border: "none",
                    padding: "0.85rem 2rem",
                    borderRadius: "50px",
                    fontWeight: 700,
                    fontSize: "1rem",
                    cursor: "pointer",
                    boxShadow: "0 16px 30px rgba(13,43,110,0.18)",
                  }}
                >
                  Get Started
                </button>
                <a
                  href="#student-guide"
                  style={{
                    background: "transparent",
                    color: "var(--navy)",
                    border: "2px solid rgba(13,43,110,0.18)",
                    padding: "0.85rem 2rem",
                    borderRadius: "50px",
                    fontWeight: 600,
                    fontSize: "1rem",
                    cursor: "pointer",
                    textDecoration: "none",
                    display: "inline-block",
                  }}
                >
                  Student Guide
                </a>
              </div>

              <div style={{ display: "flex", gap: "1.5rem", marginTop: "2rem", flexWrap: "wrap" }}>
                {["Free Access", "Secure Portal", "Updated Daily"].map((t) => (
                  <span key={t} style={{ display: "flex", alignItems: "center", gap: "6px", color: "rgba(13,43,110,0.7)", fontSize: "0.88rem" }}>
                    <span style={{ color: "var(--gold)", fontSize: "1rem" }}>✓</span> {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="hero-phone" style={{ display: "flex", justifyContent: "center", alignItems: "center", position: "relative", zIndex: 2 }}>
              <div
                style={{
                  width: "min(100%, 360px)",
                  height: "720px",
                  background: "#0a1222",
                  borderRadius: "42px",
                  border: "10px solid #0f172a",
                  boxShadow: "0 28px 80px rgba(15,23,42,0.28)",
                  padding: "0.9rem",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div style={{ width: "100%", height: "100%", borderRadius: "30px", overflow: "hidden", background: "linear-gradient(180deg, #f8fafc 0%, #edf4ff 100%)", position: "relative" }}>
                  <div style={{ height: "52px", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", background: "rgba(255,255,255,0.5)" }}>
                    <div style={{ width: "120px", height: "22px", borderRadius: "999px", background: "#0f172a", position: "absolute", top: "10px" }} />
                    <div style={{ position: "absolute", right: "1rem", color: "#0f172a", fontSize: "0.72rem", fontWeight: 700 }}>9:41</div>
                  </div>

                  <div style={{ padding: "1.4rem 1rem 1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "1.25rem" }}>
                      <div style={{ width: 42, height: 42, borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(13,43,110,0.1)" }}>
                        <img src={biriLogo} alt="Biri Technical Institute logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div style={{ textAlign: "left" }}>
                        <div style={{ color: "var(--navy)", fontWeight: 800, fontSize: "0.82rem", lineHeight: 1.1 }}>Biri Technical</div>
                        <div style={{ color: "rgba(13,43,110,0.55)", fontSize: "0.58rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>Institute</div>
                      </div>
                    </div>

                    <div style={{ marginBottom: "1.1rem" }}>
                      <div style={{ color: "var(--navy)", fontSize: "0.7rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, opacity: 0.75 }}>Welcome back</div>
                      <h3 style={{ margin: "0.35rem 0 0", color: "#0f172a", fontSize: "1.75rem", lineHeight: 1.1 }}>Login</h3>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                      <div>
                        <label style={{ display: "block", marginBottom: "0.45rem", color: "#475569", fontSize: "0.72rem", fontWeight: 600 }}>Student Index Number</label>
                        <input
                          value="CHT-2-0001"
                          readOnly
                          style={{ width: "100%", borderRadius: "14px", border: "1px solid rgba(148,163,184,0.5)", background: "rgba(255,255,255,0.9)", padding: "0.8rem 0.9rem", fontSize: "0.82rem", color: "#0f172a", outline: "none" }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", marginBottom: "0.45rem", color: "#475569", fontSize: "0.72rem", fontWeight: 600 }}>Password</label>
                        <input
                          type="password"
                          value="••••••••••"
                          readOnly
                          style={{ width: "100%", borderRadius: "14px", border: "1px solid rgba(148,163,184,0.5)", background: "rgba(255,255,255,0.9)", padding: "0.8rem 0.9rem", fontSize: "0.82rem", color: "#0f172a", outline: "none" }}
                        />
                      </div>

                      <button
                        onClick={() => onNavigate("login")}
                        style={{ width: "100%", border: "none", borderRadius: "14px", background: "linear-gradient(135deg, var(--navy), #1d4ed8)", color: "#fff", padding: "0.9rem", fontSize: "0.9rem", fontWeight: 700, cursor: "pointer", boxShadow: "0 14px 24px rgba(13,43,110,0.2)" }}
                      >
                        Login to Dashboard
                      </button>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.72rem", color: "#475569", marginTop: "0.2rem" }}>
                        <span>Remember me</span>
                        <span style={{ color: "var(--navy)", fontWeight: 700 }}>Forgot password?</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Student Guide */}
      <section id="student-guide" style={{ background: "#fff", padding: "5rem 2rem", borderTop: "1px solid rgba(13,43,110,0.08)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{ color: "var(--navy)", fontWeight: 700, letterSpacing: "0.14em", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              STUDENT GUIDE
            </div>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", fontFamily: "'DM Serif Display', serif", margin: 0 }}>How to Access Your Portal</h2>
          </div>

          <div className="guide-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            <div className="guide-card" style={{ background: "var(--navy-pale)", border: "1px solid var(--border)", borderRadius: "18px", padding: "1.5rem" }}>
              <div style={{ width: 42, height: 42, borderRadius: "12px", background: "var(--navy)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, marginBottom: "1rem" }}>1</div>
              <h3 style={{ color: "var(--navy)", margin: "0 0 0.7rem" }}>Create a Student Account</h3>
              <p style={{ color: "var(--muted-foreground)", lineHeight: 1.7, margin: 0 }}>
                Your Student ID and first-time password are assigned by the administration. Keep these credentials private and use them to access the portal.
              </p>
            </div>

            <div className="guide-card" style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "18px", padding: "1.5rem" }}>
              <div style={{ width: 42, height: 42, borderRadius: "12px", background: "var(--gold)", color: "var(--navy)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, marginBottom: "1rem" }}>2</div>
              <h3 style={{ color: "var(--navy)", margin: "0 0 0.7rem" }}>Log in to Your Account</h3>
              <p style={{ color: "var(--muted-foreground)", lineHeight: 1.7, margin: 0 }}>
                Use your student index number and password on the login form. If you are already registered, simply sign in and you will be redirected to your dashboard instantly.
              </p>
            </div>

            <div className="guide-card" style={{ background: "var(--navy-pale)", border: "1px solid var(--border)", borderRadius: "18px", padding: "1.5rem" }}>
              <div style={{ width: 42, height: 42, borderRadius: "12px", background: "var(--navy)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, marginBottom: "1rem" }}>3</div>
              <h3 style={{ color: "var(--navy)", margin: "0 0 0.7rem" }}>Access Your Student Portal</h3>
              <p style={{ color: "var(--muted-foreground)", lineHeight: 1.7, margin: 0 }}>
                Once logged in, you can view academic results, reading materials, placement updates, and your student account details from the dashboard navigation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About the school */}
      <section id="stats" style={{ background: "var(--navy)", padding: "5rem 2rem" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ maxWidth: "650px", marginBottom: "2.5rem" }}>
            <div style={{ color: "var(--gold)", fontWeight: 700, letterSpacing: "0.14em", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.75rem" }}>ABOUT BIRI TECHNICAL INSTITUTE</div>
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem, 4vw, 2.8rem)", fontFamily: "'DM Serif Display', serif", margin: "0 0 0.8rem" }}>A practical education with a purpose.</h2>
            <p style={{ color: "rgba(255,255,255,0.72)", lineHeight: 1.7, margin: 0 }}>Biri Technical Institute is a hands-on learning community where technical knowledge, responsible practice, and useful work come together.</p>
          </div>
          <div className="stat-box" style={{ display: "inline-flex", alignItems: "baseline", gap: "0.75rem", padding: "0.9rem 1.2rem", marginBottom: "2rem", border: "1px solid rgba(240,165,0,0.35)", borderRadius: "10px", background: "rgba(240,165,0,0.1)" }}>
            <strong style={{ color: "var(--gold)", fontSize: "2rem", lineHeight: 1, fontFamily: "'JetBrains Mono', monospace" }}><CountUp target={2100} suffix="+" /></strong>
            <span style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.9rem" }}>Total school population</span>
          </div>
          <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.25rem" }}>
            {schoolStory.map((item) => (
              <article key={item.title} style={{ display: "grid", gridTemplateColumns: "minmax(120px, 0.8fr) 1fr", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px", overflow: "hidden" }}>
                <img src={item.img} alt={item.title} loading="lazy" style={{ width: "100%", height: "100%", minHeight: "170px", objectFit: "cover" }} />
                <div style={{ padding: "1.25rem" }}>
                  <h3 style={{ color: "#fff", fontSize: "1rem", margin: "0 0 0.55rem" }}>{item.title}</h3>
                  <p style={{ color: "rgba(255,255,255,0.68)", lineHeight: 1.6, fontSize: "0.84rem", margin: 0 }}>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: "5rem 2rem" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div style={{ color: "var(--navy)", fontWeight: 700, letterSpacing: "0.14em", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              WHAT WE OFFER
            </div>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", fontFamily: "'DM Serif Display', serif" }}>
              Everything You Need
            </h2>
          </div>
          <div className="features-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem" }}>
            {features.map((f) => (
              <div
                key={f.title}
                className="feature-card"
                style={{
                  background: "#fff",
                  borderRadius: "16px",
                  padding: "2rem 1.5rem",
                  border: "1px solid var(--border)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-4px)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 40px rgba(13,43,110,0.12)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "";
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "12px",
                    background: "var(--navy-pale)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--navy)",
                    marginBottom: "1.2rem",
                  }}
                >
                  <FeatureIcon type={f.icon} />
                </div>
                <h3 style={{ fontSize: "1.1rem", marginBottom: "0.6rem", color: "var(--navy)" }}>{f.title}</h3>
                <p style={{ color: "var(--muted-foreground)", fontSize: "0.9rem", lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs — real photos from the workshop floor */}
      <section id="programs" style={{ padding: "5rem 2rem", background: "var(--navy-pale)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div style={{ color: "var(--navy)", fontWeight: 700, letterSpacing: "0.14em", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              HANDS-ON TRAINING
            </div>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", fontFamily: "'DM Serif Display', serif" }}>
              Our Programs
            </h2>
            <p style={{ color: "var(--muted-foreground)", maxWidth: "540px", margin: "0.75rem auto 0", fontSize: "0.95rem" }}>
              Real workshops, real equipment, real skills — a look at what our students train on every day.
            </p>
          </div>
          <div className="programs-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem" }}>
            {programs.map((p) => (
              <div key={p.title} className="program-card" style={{ background: "#fff", borderRadius: "18px", overflow: "hidden", border: "1px solid var(--border)", boxShadow: "0 8px 24px rgba(13,43,110,0.06)" }}>
                <div className="photo-card" style={{ height: "190px" }}>
                  <img src={p.img} alt={p.title} loading="lazy" />
                </div>
                <div style={{ padding: "1.3rem" }}>
                  <h3 style={{ fontSize: "1.02rem", marginBottom: "0.5rem", color: "var(--navy)" }}>{p.title}</h3>
                  <p style={{ color: "var(--muted-foreground)", fontSize: "0.87rem", lineHeight: 1.6, margin: 0 }}>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="faq-section" style={{ padding: "5rem 2rem", background: "#fff" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <div style={{ color: "var(--navy)", fontWeight: 700, letterSpacing: "0.14em", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              SUPPORT
            </div>
            <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.5rem)", fontFamily: "'DM Serif Display', serif" }}>
              Frequently Asked Questions
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {faqs.map((faq, i) => (
              <div
                key={i}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  overflow: "hidden",
                  background: openFaq === i ? "var(--navy-pale)" : "#fff",
                  transition: "background 0.2s",
                }}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "1.1rem 1.4rem",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    gap: "1rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{
                      width: 32, height: 32, borderRadius: "8px",
                      background: "rgba(13,43,110,0.1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.9rem", flexShrink: 0,
                    }}>❓</span>
                    <span style={{ color: openFaq === i ? "var(--navy)" : "var(--foreground)", fontWeight: 600, fontSize: "0.95rem" }}>
                      {faq.q}
                    </span>
                  </div>
                  <span style={{ color: "var(--navy)", fontSize: "1.2rem", flexShrink: 0 }}>
                    {openFaq === i ? "∧" : "∨"}
                  </span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: "0 1.4rem 1.2rem 1.4rem", color: "var(--muted-foreground)", fontSize: "0.92rem", lineHeight: 1.7 }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "var(--navy)", padding: "3.5rem 2rem 2rem", position: "relative", overflow: "hidden" }}>
        <div className="geo-bg" style={{ position: "absolute", inset: 0, opacity: 0.15 }} />
        <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", gap: "3rem", marginBottom: "2.5rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: "2px solid rgba(255,255,255,0.2)" }}>
                  <img src={biriLogo} alt="Biri Technical Institute logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div>
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem" }}>Biri Technical Institute</div>
                  <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Excellence · Skill · Innovation</div>
                </div>
              </div>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.88rem", lineHeight: 1.7 }}>
                Biri, Central Region<br />
                Ghana, West Africa<br />
                P.O. Box 42, Biri
              </p>
            </div>
            <div>
              <h4 style={{ color: "#fff", fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>Contact Us</h4>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", lineHeight: 2 }}>
                <div>Main: <span style={{ color: "var(--gold)" }}>+233 332 000 100</span></div>
                <div>Admissions: <span style={{ color: "var(--gold)" }}>+233 332 000 200</span></div>
                <div>WhatsApp: <span style={{ color: "var(--gold)" }}>+233 554 321 987</span></div>
              </div>
            </div>
            <div>
              <h4 style={{ color: "#fff", fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>Mail Us</h4>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", lineHeight: 2 }}>
                <div>info@biri.edu.gh</div>
                <div>admissions@biri.edu.gh</div>
                <div>portal@biri.edu.gh</div>
              </div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.82rem" }}>
              © 2026 Biri Technical Institute. All Rights Reserved.
            </p>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              {["𝕏", "f", "📷", "▶"].map((icon, i) => (
                <div key={i} style={{
                  width: 36, height: 36, borderRadius: "8px",
                  background: "var(--gold)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--navy)", fontWeight: 700, fontSize: "0.9rem",
                  cursor: "pointer",
                }}>
                  {icon}
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        .hero-heading .word {
          position: relative;
          display: inline-block;
          -webkit-text-fill-color: transparent;
          background: linear-gradient(180deg, #0d1b3e 0%, rgba(13,43,110,0.8) 100%);
          -webkit-background-clip: text;
          background-clip: text;
          text-shadow: 0 12px 30px rgba(13,43,110,0.08);
        }
        .hero-heading .word:last-child,
        .hero-heading .word:nth-child(4),
        .hero-heading .word:nth-child(6) {
          background: linear-gradient(180deg, #f0a500 0%, #d68d00 100%);
          -webkit-background-clip: text;
          background-clip: text;
        }

        @media (max-width: 768px) {
          .hero-grid > div > div { grid-template-columns: 1fr !important; min-height: auto !important; }
          .hero-phone { display: none !important; }
          .about-grid { grid-template-columns: 1fr !important; }
          .about-grid article { grid-template-columns: 120px 1fr !important; }
          .nav-links { display: none !important; }
          .hamburger { display: block !important; }
          footer > div > div:first-child { grid-template-columns: 1fr !important; gap: 1.5rem !important; }
        }
      `}</style>
    </div>
  );
}
