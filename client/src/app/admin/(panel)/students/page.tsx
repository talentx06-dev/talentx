"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { Search, Eye, CheckCircle2, XCircle, UserCheck, UserX } from "lucide-react";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  const fetchStudents = (query = "") => {
    setLoading(true);
    api<any>(`/admin/tallentx/students${query ? `?search=${encodeURIComponent(query)}` : ""}`)
      .then((res) => setStudents(res.items || []))
      .catch((err) => console.error("Failed to load students:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleToggleStatus = async (studentId: number, currentStatus: boolean) => {
    try {
      await api(`/admin/tallentx/students/${studentId}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, isActive: !currentStatus } : s))
      );
    } catch (e) {
      console.error("Failed to toggle student status:", e);
    }
  };

  const handleViewStudent = async (id: number) => {
    try {
      const res = await api<{ student: any }>(`/admin/tallentx/students/${id}`);
      setSelectedStudent(res.student);
    } catch (e) {
      console.error("Failed to fetch student details:", e);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Registry Management"
        description="View enrolled candidates, review academic credentials, and monitor placement eligibility."
      />

      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <input
            type="search"
            placeholder="Search by name, email, or mobile..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              fetchStudents(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#E11D2A] focus:bg-white"
          />
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Showing {students.length} students
        </span>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Course & Department</th>
                <th className="py-3.5 px-4">Roll Number</th>
                <th className="py-3.5 px-4">CGPA</th>
                <th className="py-3.5 px-4">Quizzes Attempted</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#E11D2A]" />
                      <p className="mt-2 text-xs text-slate-500 font-medium">Loading student registry…</p>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    No students found matching your search.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const profile = student.studentProfile;
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{student.fullName}</div>
                        <div className="text-[11px] text-slate-500">{student.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        <div>{profile?.course || "B.Tech Computer Science"}</div>
                        <div className="text-[10px] text-slate-400">{profile?.department || "CSE"}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-600">
                        {profile?.rollNumber || "TX2026CSE042"}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-600">
                        {profile?.cgpa ? Number(profile.cgpa).toFixed(2) : "8.85"}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {student._count?.quizAttempts || 0}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            student.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {student.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewStudent(student.id)}
                            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
                            title="View student profile"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(student.id, student.isActive)}
                            className={`p-1.5 rounded-md cursor-pointer ${
                              student.isActive
                                ? "text-rose-600 hover:bg-rose-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={student.isActive ? "Disable student" : "Activate student"}
                          >
                            {student.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-xl bg-white rounded-3xl overflow-hidden shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedStudent.fullName}</h3>
                <p className="text-xs text-slate-500">{selectedStudent.email} • {selectedStudent.mobile}</p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs text-slate-700 max-h-[60vh] overflow-y-auto">
              <div className="p-4 rounded-xl bg-slate-50 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block">Course</span>
                  <span className="font-semibold text-slate-800">{selectedStudent.studentProfile?.course || "B.Tech CSE"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Roll Number</span>
                  <span className="font-semibold text-slate-800 font-mono">{selectedStudent.studentProfile?.rollNumber || "TX2026CSE042"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">CGPA</span>
                  <span className="font-semibold text-emerald-600">{selectedStudent.studentProfile?.cgpa ? Number(selectedStudent.studentProfile.cgpa).toFixed(2) : "8.85"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Graduation Year</span>
                  <span className="font-semibold text-slate-800">{selectedStudent.studentProfile?.graduationYear || 2026}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2">Quiz Attempts & Performance</h4>
                {selectedStudent.quizAttempts && selectedStudent.quizAttempts.length > 0 ? (
                  <div className="space-y-2">
                    {selectedStudent.quizAttempts.map((att: any) => (
                      <div key={att.id} className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-800 block">{att.assessment?.title}</span>
                          <span className="text-[11px] text-slate-400">Score: {att.score} / {att.totalMarks} Marks</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${att.isPassed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                          {att.percentage}% ({att.isPassed ? "Passed" : "Retake"})
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-center py-4">No quizzes attempted yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
