"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiUrl } from "@/lib/apiBase";

type Course = "CSE" | "ECE" | "ME" | "CE";
type CourseFilter = "ALL" | Course;

interface Student {
  _id: string;
  name: string;
  rollNo: string;
  email: string;
  course: Course;
  year: number;
  gpa: number;
}

interface CourseStat {
  course: Course;
  count: number;
  averageGpa: number;
}

interface StatsResponse {
  totalStudents: number;
  averageGpa: number;
  byCourse: CourseStat[];
}

const COURSES: Course[] = ["CSE", "ECE", "ME", "CE"];
const COURSE_FILTERS: CourseFilter[] = ["ALL", ...COURSES];

const DEFAULT_API_BASE = apiUrl(8);

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export interface StudentManagerProps {
  apiBase?: string;
  authToken?: string | null;
  onUnauthorized?: () => void;
}

export function StudentManagerClient({
  apiBase,
  authToken,
  onUnauthorized,
}: StudentManagerProps = {}) {
  const API_BASE = (apiBase || DEFAULT_API_BASE).replace(/\/$/, "");
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<StatsResponse>({
    totalStudents: 0,
    averageGpa: 0,
    byCourse: [],
  });
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState<CourseFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState<Course>("CSE");
  const [year, setYear] = useState("1");
  const [gpa, setGpa] = useState("8.0");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (courseFilter !== "ALL") params.set("course", courseFilter);

    try {
      const headers: HeadersInit = authToken
        ? { Authorization: `Bearer ${authToken}` }
        : {};
      const [listRes, statsRes] = await Promise.all([
        fetch(`${API_BASE}/api/students?${params.toString()}`, { headers }),
        fetch(`${API_BASE}/api/students/stats`, { headers }),
      ]);

      if (listRes.status === 401 || statsRes.status === 401) {
        onUnauthorized?.();
        return;
      }

      if (!listRes.ok || !statsRes.ok) {
        throw new Error("Failed to fetch students or stats");
      }

      const listData = await listRes.json();
      const statsData = await statsRes.json();

      setStudents(Array.isArray(listData.students) ? listData.students : []);
      setStats(statsData);
      setOffline(false);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load student data."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [API_BASE, authToken, onUnauthorized, search, courseFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadData]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setRollNo("");
    setEmail("");
    setCourse("CSE");
    setYear("1");
    setGpa("8.0");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setSaving(true);

    const payload = {
      name: name.trim(),
      rollNo: rollNo.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
      course,
      year: Number(year),
      gpa: Number(gpa),
    };

    try {
      const url = editingId
        ? `${API_BASE}/api/students/${editingId}`
        : `${API_BASE}/api/students`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed (${res.status})`);
      }

      resetForm();
      setOffline(false);
      await loadData();
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to save student."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (student: Student) => {
    setEditingId(student._id);
    setName(student.name);
    setRollNo(student.rollNo);
    setEmail(student.email);
    setCourse(student.course);
    setYear(String(student.year));
    setGpa(String(student.gpa));
    setErrorMsg(null);
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/students/${id}`, {
        method: "DELETE",
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (!res.ok && res.status !== 204) {
        throw new Error(`Delete failed (${res.status})`);
      }
      if (editingId === id) resetForm();
      await loadData();
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to delete student."
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 8 · Express + Mongoose Aggregation
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Student Management System
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-500">
            API: {API_BASE}
          </span>
        </header>

        {offline && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Student API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp8
                </code>{" "}
                and retry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadData()}
              className={`shrink-0 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 ${FOCUS_RING}`}
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <section
          aria-label="Student statistics"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Students
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-slate-900">
              {stats.totalStudents}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Courses Active
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-indigo-700">
              {stats.byCourse.length}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500">
              {stats.byCourse.map((c) => `${c.course}: ${c.count}`).join(" · ") ||
                "—"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Average GPA
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-emerald-700">
              {stats.averageGpa.toFixed(2)}
            </p>
          </div>
        </section>

        {/* Add / Edit Form */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? "Edit Student" : "Add Student"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className={`rounded-lg px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 ${FOCUS_RING}`}
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label
                htmlFor="exp8-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Name
              </label>
              <input
                id="exp8-name"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
              />
            </div>

            <div>
              <label
                htmlFor="exp8-roll"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Roll No
              </label>
              <input
                id="exp8-roll"
                type="text"
                required
                minLength={3}
                maxLength={20}
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder="23CSE001"
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm uppercase ${FOCUS_RING}`}
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="exp8-email"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Email
              </label>
              <input
                id="exp8-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@jecrc.edu"
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
              />
            </div>

            <div>
              <label
                htmlFor="exp8-course"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Course
              </label>
              <select
                id="exp8-course"
                value={course}
                onChange={(e) => setCourse(e.target.value as Course)}
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="exp8-year"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Year (1–4)
              </label>
              <input
                id="exp8-year"
                type="number"
                min={1}
                max={4}
                step={1}
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
              />
            </div>

            <div>
              <label
                htmlFor="exp8-gpa"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                GPA (0–10)
              </label>
              <input
                id="exp8-gpa"
                type="number"
                min={0}
                max={10}
                step="0.1"
                required
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
              />
            </div>

            <div className="flex items-end sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                disabled={saving}
                className={`rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 ${FOCUS_RING}`}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Student"
                    : "Add Student"}
              </button>
            </div>
          </form>

          {errorMsg && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              {errorMsg}
            </p>
          )}
        </section>

        {/* Search & Course Filter Chips */}
        <section className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="exp8-search" className="sr-only">
              Search students
            </label>
            <input
              id="exp8-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, roll no, or email..."
              className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm ${FOCUS_RING}`}
            />
          </div>

          <div
            role="group"
            aria-label="Filter by course"
            className="flex flex-wrap gap-1.5"
          >
            {COURSE_FILTERS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setCourseFilter(chip)}
                aria-pressed={courseFilter === chip}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold ${FOCUS_RING} ${courseFilter === chip
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </section>

        {/* Students Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Loading students...
            </div>
          ) : students.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-base font-semibold text-slate-800">
                No students found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try adjusting your search or course filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Roll No</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3">GPA</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student) => (
                    <tr key={student._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                        {student.rollNo}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {student.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {student.email}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">
                          {student.course}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        Year {student.year}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-700">
                        {student.gpa.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(student)}
                            className={`rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(student._id)}
                            className={`rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 ${FOCUS_RING}`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
