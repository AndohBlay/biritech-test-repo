import { supabase } from "./supabase";

export interface PlacementRecord {
  company: string;
  location: string;
  duration: string;
  supervisor: string;
  supervisorPhone: string;
  supervisorEmail: string;
  status: string;
  department: string;
  remarks: string;
}

interface PlacementRow {
  company: string;
  department: string;
  location: string;
  start_date: string;
  end_date: string;
  supervisor_name: string;
  supervisor_phone: string | null;
  supervisor_email: string | null;
  status: string;
  remarks: string | null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function toPlacement(row: PlacementRow): PlacementRecord {
  return {
    company: row.company,
    location: row.location,
    duration: `${formatDate(row.start_date)} – ${formatDate(row.end_date)}`,
    supervisor: row.supervisor_name,
    supervisorPhone: row.supervisor_phone ?? "—",
    supervisorEmail: row.supervisor_email ?? "—",
    status: row.status,
    department: row.department,
    remarks: row.remarks ?? "",
  };
}

/** Fetches the student's currently assigned attachment placement, if any. */
export async function fetchAssignedPlacement(studentId: string): Promise<PlacementRecord | undefined> {
  const normalizedId = studentId.trim().toUpperCase();
  const { data, error } = await supabase
    .from("placements")
    .select("company, department, location, start_date, end_date, supervisor_name, supervisor_phone, supervisor_email, status, remarks")
    .eq("student_id", normalizedId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toPlacement(data as PlacementRow) : undefined;
}

export interface SelfPlacementFormValues {
  company: string;
  location: string;
  department: string;
  supervisorName: string;
  supervisorEmail: string;
  supervisorPhone: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface SelfPlacementRequestRecord extends SelfPlacementFormValues {
  status: string;
  createdAt: string;
}

interface SelfPlacementRow {
  company: string;
  location: string;
  department: string;
  supervisor_name: string;
  supervisor_email: string;
  supervisor_phone: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  created_at: string;
}

function toSelfPlacementRequest(row: SelfPlacementRow): SelfPlacementRequestRecord {
  return {
    company: row.company,
    location: row.location,
    department: row.department,
    supervisorName: row.supervisor_name,
    supervisorEmail: row.supervisor_email,
    supervisorPhone: row.supervisor_phone,
    startDate: row.start_date,
    endDate: row.end_date,
    reason: row.reason,
    status: row.status,
    createdAt: row.created_at,
  };
}

/** Fetches the most recent self-placement request the student has submitted, if any. */
export async function fetchLatestSelfPlacementRequest(studentId: string): Promise<SelfPlacementRequestRecord | undefined> {
  const normalizedId = studentId.trim().toUpperCase();
  const { data, error } = await supabase
    .from("self_placement_requests")
    .select("company, location, department, supervisor_name, supervisor_email, supervisor_phone, start_date, end_date, reason, status, created_at")
    .eq("student_id", normalizedId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toSelfPlacementRequest(data as SelfPlacementRow) : undefined;
}

/** Submits a new self-placement request for lecturer approval. */
export async function submitSelfPlacementRequest(
  studentId: string,
  values: SelfPlacementFormValues
): Promise<void> {
  const normalizedId = studentId.trim().toUpperCase();
  const { error } = await supabase.from("self_placement_requests").insert({
    student_id: normalizedId,
    company: values.company,
    location: values.location,
    department: values.department,
    supervisor_name: values.supervisorName,
    supervisor_email: values.supervisorEmail,
    supervisor_phone: values.supervisorPhone,
    start_date: values.startDate,
    end_date: values.endDate,
    reason: values.reason,
  });

  if (error) throw new Error(error.message);
}
