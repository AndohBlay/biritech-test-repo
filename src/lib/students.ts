import { supabase } from "./supabase";

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  program: string;
  year: number;
  avatarUrl?: string;
  mustChangePassword?: boolean;
}

export const PROGRAMS = [
  "Electrical Engineering Technology",
  "Building Technology",
  "Welding & Fabrication",
  "Plumbing & Building Services",
  "Industrial Automation & Controls",
  "Automotive Engineering Technology",
];

export const LEVELS = [
  { value: 1, label: "Level 100 (Year 1)" },
  { value: 2, label: "Level 200 (Year 2)" },
  { value: 3, label: "Level 300 (Year 3)" },
  { value: 4, label: "Level 400 (Year 4)" },
];

interface StudentRow {
  id: string;
  name: string;
  email: string;
  program: string;
  year: number;
  avatar_url: string | null;
  must_change_password: boolean | null;
}

function toStudent(row: StudentRow): StudentRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    program: row.program,
    year: row.year,
    avatarUrl: row.avatar_url ?? undefined,
    mustChangePassword: row.must_change_password ?? true,
  };
}

export async function findStudentById(id: string): Promise<StudentRecord | undefined> {
  const normalizedId = id.trim().toUpperCase();
  const { data, error } = await supabase
    .from("students")
    .select("id, name, email, program, year, avatar_url, must_change_password")
    .eq("id", normalizedId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toStudent(data as StudentRow) : undefined;
}

export async function authenticate(id: string, password: string): Promise<StudentRecord | undefined> {
  const normalizedId = id.trim().toUpperCase();
  const student = await findStudentById(normalizedId);
  if (!student) return undefined;

  const firstLoginPassword = password.trim().toUpperCase() === normalizedId ? normalizedId : password;
  const { error } = await supabase.auth.signInWithPassword({ email: student.email, password: firstLoginPassword });
  if (error) throw new Error(error.message);
  return student;
}

export async function updateStudentAvatar(id: string, avatarUrl: string): Promise<StudentRecord | undefined> {
  const { data, error } = await supabase
    .from("students")
    .update({ avatar_url: avatarUrl })
    .eq("id", id.trim().toUpperCase())
    .select("id, name, email, program, year, avatar_url")
    .single();

  if (error) throw new Error(error.message);
  return data ? toStudent(data as StudentRow) : undefined;
}

export async function changeStudentPassword(password: string): Promise<void> {
  const { error: authError } = await supabase.auth.updateUser({ password });
  if (authError) throw new Error(authError.message);

  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error("No authenticated student session.");

  const { error } = await supabase
    .from("students")
    .update({ must_change_password: false })
    .eq("email", user.user.email);
  if (error) throw new Error(error.message);
}
