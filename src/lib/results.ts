import { supabase } from "./supabase";

export interface ResultRow {
  course: string;
  code: string;
  credit: number;
  score: number;
  grade: string;
  remark: string;
}

interface ResultRecord {
  id: string;
  semester: string;
  course_name: string;
  course_code: string;
  credit: number;
  score: number;
  grade: string;
  remark: string;
}

function toResultRow(record: ResultRecord): ResultRow {
  return {
    course: record.course_name,
    code: record.course_code,
    credit: record.credit,
    score: record.score,
    grade: record.grade,
    remark: record.remark,
  };
}

/**
 * Fetches every published result for a student and groups it by semester.
 * Semesters are ordered most-recent-first based on how they first appear
 * in the query (published_at desc), matching the previous static ordering.
 */
export async function fetchResultsByStudent(
  studentId: string
): Promise<{ semesters: string[]; resultsBySemester: Record<string, ResultRow[]> }> {
  const normalizedId = studentId.trim().toUpperCase();
  const { data, error } = await supabase
    .from("results")
    .select("id, semester, course_name, course_code, credit, score, grade, remark")
    .eq("student_id", normalizedId)
    .order("published_at", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as ResultRecord[];
  const semesters: string[] = [];
  const resultsBySemester: Record<string, ResultRow[]> = {};

  for (const row of rows) {
    if (!resultsBySemester[row.semester]) {
      resultsBySemester[row.semester] = [];
      semesters.push(row.semester);
    }
    resultsBySemester[row.semester].push(toResultRow(row));
  }

  return { semesters, resultsBySemester };
}

const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  D: 1.0,
  F: 0,
};

export function calcGPA(results: ResultRow[]): string {
  let totalPoints = 0;
  let totalCredits = 0;
  for (const r of results) {
    totalPoints += (GRADE_POINTS[r.grade] ?? 0) * r.credit;
    totalCredits += r.credit;
  }
  return totalCredits ? (totalPoints / totalCredits).toFixed(2) : "0.00";
}

/** Cumulative GPA across every semester on record — used on the Overview page. */
export async function fetchCumulativeGPA(studentId: string): Promise<string> {
  const { resultsBySemester } = await fetchResultsByStudent(studentId);
  const allResults = Object.values(resultsBySemester).flat();
  return calcGPA(allResults);
}
