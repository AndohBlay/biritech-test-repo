import { supabase } from "./supabase";

export interface MaterialRecord {
  id: string;
  title: string;
  course: string;
  category: string;
  type: string;
  size: string;
  date: string;
  lecturer: string;
  fileUrl: string;
}

interface MaterialRow {
  id: string;
  title: string;
  course_code: string;
  category: string;
  lecturer_name: string;
  file_url: string;
  file_type: string;
  file_size_bytes: number | null;
  published_at: string;
}

function formatSize(bytes: number | null): string {
  if (!bytes) return "—";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GH", { month: "short", day: "numeric", year: "numeric" });
}

function toMaterial(row: MaterialRow): MaterialRecord {
  return {
    id: row.id,
    title: row.title,
    course: row.course_code,
    category: row.category,
    type: row.file_type,
    size: formatSize(row.file_size_bytes),
    date: formatDate(row.published_at),
    lecturer: row.lecturer_name,
    fileUrl: row.file_url,
  };
}

/** Fetches every published reading material, newest first. */
export async function fetchMaterials(): Promise<MaterialRecord[]> {
  const { data, error } = await supabase
    .from("materials")
    .select("id, title, course_code, category, lecturer_name, file_url, file_type, file_size_bytes, published_at")
    .order("published_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toMaterial(row as MaterialRow));
}
