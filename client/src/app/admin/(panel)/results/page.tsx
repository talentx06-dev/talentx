"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { CheckCircle2, XCircle, Clock, Search, Filter } from "lucide-react";

export default function AdminResultsPage() {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PASSED" | "FAILED">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ attempts: any[] }>("/admin/tallentx/results")
      .then((res) => setAttempts(res.attempts || []))
      .catch((err) => console.error("Failed to fetch results:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredAttempts = attempts.filter((att) => {
    const matchesFilter =
      filter === "ALL" || (filter === "PASSED" && att.isPassed) || (filter === "FAILED" && !att.isPassed);
    const matchesSearch =
      !search.trim() ||
      att.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      att.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      att.assessment?.title?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment Results & Learning Progress"
        description="Comprehensive log of all student assessment attempts, percentage scores, and performance status."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <input
            type="search"
            placeholder="Search by student or assessment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#E11D2A] focus:bg-white"
          />
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filter === "ALL" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Submissions
          </button>
          <button
            onClick={() => setFilter("PASSED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filter === "PASSED" ? "bg-white text-emerald-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Passed Only
          </button>
          <button
            onClick={() => setFilter("FAILED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filter === "FAILED" ? "bg-white text-rose-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Retakes Needed
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Assessment</th>
                <th className="py-3.5 px-4">Marks Obtained</th>
                <th className="py-3.5 px-4">Percentage Score</th>
                <th className="py-3.5 px-4">Time Spent</th>
                <th className="py-3.5 px-4">Result Status</th>
                <th className="py-3.5 px-4 text-right">Completion Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#E11D2A]" />
                      <p className="mt-2 text-xs text-slate-500 font-medium">Loading quiz submissions…</p>
                    </div>
                  </td>
                </tr>
              ) : filteredAttempts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    No quiz attempts found.
                  </td>
                </tr>
              ) : (
                filteredAttempts.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{attempt.user?.fullName}</div>
                      <div className="text-[11px] text-slate-500">{attempt.user?.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{attempt.assessment?.title}</div>
                      <div className="text-[10px] text-slate-400">{attempt.assessment?.skillCategory}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {attempt.score} / {attempt.totalMarks}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {attempt.percentage}%
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {Math.floor(attempt.timeSpentSeconds / 60)}m {attempt.timeSpentSeconds % 60}s
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          attempt.isPassed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {attempt.isPassed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {attempt.isPassed ? "Passed" : "Retake"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-500">
                      {new Date(attempt.completedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
