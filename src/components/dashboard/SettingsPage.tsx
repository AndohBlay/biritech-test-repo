import { useRef, useState } from "react";
import { toast } from "../../lib/toast";
import { updateStudentAvatar } from "../../lib/students";

interface Student {
  id: string;
  name: string;
  email?: string;
  program: string;
  year: number;
  avatarUrl?: string;
}

interface Props {
  student: Student;
  onProfileUpdate: (student: Student) => void;
}

export default function SettingsPage({ student, onProfileUpdate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(student.avatarUrl ?? "");

  const initials = student.name.split(" ").map((part) => part[0]).join("").slice(0, 2);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Choose an image file", "!");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("Profile pictures must be smaller than 2 MB", "!");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const avatarUrl = String(reader.result);
      const updatedStudent = { ...student, avatarUrl };
      updateStudentAvatar(student.id, avatarUrl);
      setPreview(avatarUrl);
      onProfileUpdate(updatedStudent);
      toast("Profile picture updated", "✓");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "760px" }}>
      <div>
        <h2 style={{ color: "var(--navy)", margin: 0 }}>Settings</h2>
        <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: "0.88rem" }}>
          Manage the profile details you control. Academic information is published by the institute.
        </p>
      </div>

      <section style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "14px", padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" }}>
          <div style={{ width: 92, height: 92, borderRadius: "50%", overflow: "hidden", background: "var(--navy)", color: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.6rem", fontWeight: 800, flexShrink: 0 }}>
            {preview ? <img src={preview} alt={`${student.name} profile`} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials}
          </div>
          <div style={{ flex: 1, minWidth: "220px" }}>
            <h3 style={{ color: "var(--navy)", margin: "0 0 4px", fontSize: "1rem" }}>Profile picture</h3>
            <p style={{ color: "var(--muted-foreground)", margin: "0 0 0.9rem", fontSize: "0.84rem" }}>Use a clear JPG, PNG, or WEBP image up to 2 MB.</p>
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhotoChange} style={{ display: "none" }} />
            <button type="button" onClick={() => inputRef.current?.click()} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--navy)", color: "#fff", border: "none", borderRadius: "9px", padding: "0.65rem 1rem", fontFamily: "inherit", fontWeight: 700, cursor: "pointer" }}>
              <span aria-hidden="true">+</span> Choose image
            </button>
          </div>
        </div>
      </section>

      <section style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "14px", padding: "1.5rem" }}>
        <h3 style={{ color: "var(--navy)", margin: "0 0 1rem", fontSize: "1rem" }}>Student account</h3>
        <div className="grid-2" style={{ gap: "1rem" }}>
          {[{ label: "Full name", value: student.name }, { label: "Student ID", value: student.id }, { label: "Programme", value: student.program }, { label: "Level", value: `Year ${student.year}` }].map((field) => (
            <div key={field.label}>
              <div style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{field.label}</div>
              <div style={{ color: "var(--foreground)", fontSize: "0.9rem", marginTop: "4px" }}>{field.value}</div>
            </div>
          ))}
        </div>
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", margin: "1.2rem 0 0" }}>Contact the administration to correct your name, programme, level, or student ID.</p>
      </section>
    </div>
  );
}
