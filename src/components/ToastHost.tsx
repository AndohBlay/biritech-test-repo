import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { ToastPayload } from "../lib/toast";

export default function ToastHost() {
  const [toasts, setToasts] = useState<ToastPayload[]>([]);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<ToastPayload>).detail;
      setToasts((prev) => [...prev, detail]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== detail.id));
      }, 3800);
    };
    window.addEventListener("bti-toast", handler);
    return () => window.removeEventListener("bti-toast", handler);
  }, []);

  useEffect(() => {
    if (!stackRef.current) return;
    const last = stackRef.current.lastElementChild;
    if (last) {
      gsap.fromTo(
        last,
        { x: 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }
      );
    }
  }, [toasts]);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" ref={stackRef}>
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span>{t.icon}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
