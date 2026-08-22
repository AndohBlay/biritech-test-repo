import { useState } from "react";
import LandingPage from "./components/LandingPage";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";
import ToastHost from "./components/ToastHost";

type Page = "landing" | "login" | "dashboard";

interface Student {
  id: string;
  name: string;
  program: string;
  year: number;
}

export default function App() {
  const [page, setPage] = useState<Page>("landing");
  const [student, setStudent] = useState<Student | null>(null);

  const handleLogin = (s: object) => {
    setStudent(s as Student);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setStudent(null);
    setPage("landing");
  };

  let content;
  if (page === "landing") {
    content = <LandingPage onNavigate={(p) => setPage(p as Page)} />;
  } else if (page === "login") {
    content = <LoginPage onLogin={handleLogin} onNavigate={(p) => setPage(p as Page)} />;
  } else if (page === "dashboard" && student) {
    content = <Dashboard student={student} onLogout={handleLogout} />;
  } else {
    // Fallback: redirect to login if dashboard accessed without auth
    content = <LoginPage onLogin={handleLogin} onNavigate={(p) => setPage(p as Page)} />;
  }

  return (
    <>
      {content}
      <ToastHost />
    </>
  );
}
