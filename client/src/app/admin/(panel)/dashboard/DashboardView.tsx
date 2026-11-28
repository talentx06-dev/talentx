"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { Badge, StatusBadge } from "@/components/admin/StatusBadge";
import {
  UsersIcon,
  StarIcon,
  ReceiptIcon,
  BoxIcon,
  FolderIcon,
  HistoryIcon,
} from "@/components/admin/icons";
import { api } from "@/lib/api";
import {
  GraduationCap,
  Sparkles,
  FileText,
  PlayCircle,
  PlusCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Award,
} from "lucide-react";

export function DashboardView() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<any>("/admin/tallentx/stats")
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to load admin stats:", err))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {
    totalStudents: 1,
    totalCategories: 3,
    totalSubcategories: 10,
    totalVideos: 7,
    totalMaterials: 4,
    totalTemplates: 4,
    totalAssessments: 2,
    totalAttempts: 1,
    passRate: 100,
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="TalentX Administration Overview"
        description="Monitor student registrations, assessment performance, and learning resources."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/assessments"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs active:scale-[0.98] transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              New Assessment
            </Link>
            <Link
              href="/admin/resume-videos"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <PlayCircle className="h-4 w-4" />
              Add Video
            </Link>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="Registered Students"
          value={String(stats.totalStudents)}
          icon={<UsersIcon />}
          hint="Enrolled on portal"
        />
        <StatCard
          label="Active Assessments"
          value={String(stats.totalAssessments)}
          icon={<StarIcon />}
          hint="With timed MCQs"
        />
        <StatCard
          label="Quiz Attempts"
          value={String(stats.totalAttempts)}
          icon={<ReceiptIcon />}
          hint="Student submissions"
        />
        <StatCard
          label="Pass Rate"
          value={`${stats.passRate}%`}
          icon={<BoxIcon />}
          hint="Assessments cleared"
        />
        <StatCard
          label="Resume Formats"
          value={String(stats.totalTemplates)}
          icon={<FolderIcon />}
          hint="ATS-ready PDF samples"
        />
      </div>

      {/* Quick Access Management Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Content & Module Management
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            href="/admin/students"
            className="p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 block">Manage Students</span>
              <span className="text-[10px] text-slate-500">Profiles, CGPA & Status</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            href="/admin/assessments"
            className="p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 block">Assessments & Quizzes</span>
              <span className="text-[10px] text-slate-500">Questions & Scoring</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            href="/admin/resumes"
            className="p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 block">Sample Resumes</span>
              <span className="text-[10px] text-slate-500">PDFs for Tech & MBA</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            href="/admin/learning-categories"
            className="p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 block">Learning Categories</span>
              <span className="text-[10px] text-slate-500">General, Tech, Soft Skills</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Two-column layout: Recent Attempts & Recent Students */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quiz Attempts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Assessment Submissions</h3>
              <p className="text-xs text-slate-500">Live student attempt logs and score calculations</p>
            </div>
            <Link href="/admin/results" className="text-xs font-semibold text-[#E11D2A] hover:underline">
              View all
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {data?.recentAttempts && data.recentAttempts.length > 0 ? (
              data.recentAttempts.map((att: any) => (
                <div key={att.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{att.user?.fullName || "Student"}</span>
                    <span className="text-slate-500 text-[11px]">{att.assessment?.title}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="font-bold text-slate-900 block">{att.percentage}%</span>
                      <span className="text-[10px] text-slate-400">{att.score}/{att.totalMarks} Marks</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        att.isPassed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {att.isPassed ? "Passed" : "Retake"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">No attempts logged yet.</p>
            )}
          </div>
        </div>

        {/* Recently Registered Students */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Enrolled Students</h3>
              <p className="text-xs text-slate-500">Registered campus candidates</p>
            </div>
            <Link href="/admin/students" className="text-xs font-semibold text-[#E11D2A] hover:underline">
              Manage all
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {data?.recentStudents && data.recentStudents.length > 0 ? (
              data.recentStudents.map((st: any) => (
                <div key={st.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{st.fullName}</span>
                    <span className="text-slate-500 text-[11px]">{st.email}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-slate-700 block">
                      {st.studentProfile?.course || "B.Tech CSE"}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-bold">
                      CGPA: {st.studentProfile?.cgpa ? Number(st.studentProfile.cgpa).toFixed(2) : "8.85"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">No students registered yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
