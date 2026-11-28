"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { StudentDashboardData } from "@/types";
import {
  FileText,
  BookOpen,
  Briefcase,
  TrendingUp,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  Download,
  PlayCircle,
  GraduationCap,
  Sparkles,
  ChevronRight,
  Brain,
  ShieldCheck,
  Check,
  Compass,
} from "lucide-react";

export default function StudentDashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeVideoModal, setActiveVideoModal] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
      return;
    }

    if (user) {
      api<StudentDashboardData>("/student/dashboard")
        .then((res) => {
          setData(res);
        })
        .catch((err) => {
          console.error("Failed to load dashboard data:", err);
        })
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || (loading && !data)) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-sm font-medium text-slate-600">Loading student dashboard…</p>
      </div>
    );
  }

  const profile = user?.studentProfile || data?.student?.studentProfile;
  const stats = data?.stats || {
    totalModules: 14,
    completedCourses: 1,
    pendingQuizzes: 3,
    overallProgress: 25,
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-16">
      {/* ─── Hero Welcome & Student Profile Bar ────────────────────────── */}
      <section className="bg-gradient-to-br from-[#0B132B] via-[#0F172A] to-[#1E293B] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                Student Career Portal
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Welcome back, {user?.fullName || "Student"}!
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Track your learning milestones, master competitive reasoning, polish your ATS resume, and prepare for campus placement drives.
              </p>
            </div>

            {/* Student Profile Quick Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 text-xs text-slate-200 min-w-[280px]">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#E11D2A] to-[#0B132B] flex items-center justify-center text-white font-bold text-base shadow-sm">
                  {user?.fullName?.charAt(0) || "S"}
                </div>
                <div>
                  <p className="font-bold text-white text-sm">{user?.fullName}</p>
                  <p className="text-[11px] text-red-300 font-medium">
                    {profile?.course || "B.Tech Computer Science"}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Roll Number</span>
                  <span className="font-semibold text-white">{profile?.rollNumber || "TX2026CSE042"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">CGPA</span>
                  <span className="font-semibold text-emerald-400">{profile?.cgpa ? Number(profile.cgpa).toFixed(2) : "8.85"} / 10.0</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Graduation</span>
                  <span className="font-semibold text-white">{profile?.graduationYear || 2026}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Active Backlogs</span>
                  <span className="font-semibold text-emerald-400">{profile?.backlogs ?? 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Overall Progress Meter */}
          <div className="mt-8 bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-200 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-red-400" />
                Overall Learning & Assessment Progress
              </span>
              <span className="font-bold text-red-400 text-sm">{stats.overallProgress}% Completed</span>
            </div>
            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#E11D2A] to-red-500 h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.max(5, stats.overallProgress)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Metric Stat Cards ────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-lg bg-slate-100 text-[#0B132B] flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Total Modules</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{stats.totalModules}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Completed Courses</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{stats.completedCourses}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Pending Quizzes</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{stats.pendingQuizzes}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-lg bg-red-50 text-[#E11D2A] flex items-center justify-center shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Placement Readiness</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">85% High</p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 4 Main Portal Modules as Attractive Cards ───────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B132B] tracking-tight">Core Career Modules</h2>
            <p className="text-xs sm:text-sm text-slate-500">Access training resources, assessments and placement tracks</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Module 1: Resume Builder */}
          <div className="group relative bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between hover:border-red-300">
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-[#E11D2A] to-rose-600 text-white flex items-center justify-center shadow-sm">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#E11D2A] border border-red-200">
                  Active Module
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] group-hover:text-[#E11D2A] transition-colors">
                Resume Builder
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Watch expert masterclasses on ATS optimization, action verbs, and preview/download verified resume formats for technical & management roles.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Templates & Videos</span>
              <Link
                href="/resume-builder"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E11D2A] hover:text-[#C91824] transition-colors"
              >
                Access Builder
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Module 2: Learning Hub */}
          <div className="group relative bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between hover:border-slate-400">
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-[#0B132B] to-slate-800 text-white flex items-center justify-center shadow-sm">
                  <BookOpen className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-[#0B132B] border border-slate-200">
                  Active Hub
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] group-hover:text-[#E11D2A] transition-colors">
                Learning Hub
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Master 3 core skill pillars: General Skills (Aptitude, Logic, Critical Thinking), Technical Engineering tracks, and Employability Skills.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">3 Categories</span>
              <Link
                href="/learning-hub"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B132B] hover:text-[#E11D2A] transition-colors"
              >
                Start Learning
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Module 3: Job Opportunities (Active Module) */}
          <div className="relative bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-all">
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                  Live Drives
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-800">
                Job Opportunities
              </h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Campus placement drives, corporate roles, salary packages, and direct eligibility screening applications.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Campus Drives</span>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B132B] hover:text-[#E11D2A]"
              >
                Explore Drives
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Module 4: Placement Tracking (Active Tracker) */}
          <div className="relative bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-all">
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  Live Status
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-800">
                Placement Tracking
              </h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Real-time tracking of applied drives, selection and interview round status, feedback analytics, and offer history.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Offer Updates</span>
              <Link
                href="/placements"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B132B] hover:text-[#E11D2A]"
              >
                View Status
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Training Materials & Recent Videos Grid ─────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recently Uploaded Training Materials */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-red-50 text-[#E11D2A] flex items-center justify-center">
                  <Download className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-[#0B132B] text-base">Recently Uploaded Resources</h3>
              </div>
              <Link href="/learning-hub" className="text-xs font-semibold text-[#E11D2A] hover:text-[#C91824]">
                View all
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {(data?.recentMaterials && data.recentMaterials.length > 0
                ? data.recentMaterials
                : [
                    {
                      id: 1,
                      title: "Critical Thinking & Cognitive Reasoning Guide",
                      description: "Handbook covering syllogistic reasoning & fallacies.",
                      fileUrl: "/sample-resumes/critical-thinking-guide.pdf",
                      fileSize: "2.4 MB",
                      fileType: "PDF",
                      downloadCount: 185,
                    },
                    {
                      id: 2,
                      title: "Quantitative Aptitude Formulas & Shortcuts",
                      description: "Quick revision formula sheet for placements.",
                      fileUrl: "/sample-resumes/aptitude-formula-sheet.pdf",
                      fileSize: "1.8 MB",
                      fileType: "PDF",
                      downloadCount: 310,
                    },
                    {
                      id: 3,
                      title: "Full Stack Interview Handbook & Primer",
                      description: "Top 100 web development technical interview questions.",
                      fileUrl: "/sample-resumes/fullstack-handbook.pdf",
                      fileSize: "4.2 MB",
                      fileType: "PDF",
                      downloadCount: 220,
                    },
                  ]
              ).map((m: any) => (
                <div key={m.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate">{m.title}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{m.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400 font-medium">
                      <span>{m.fileType || "PDF"}</span>
                      <span>•</span>
                      <span>{m.fileSize || "2 MB"}</span>
                      <span>•</span>
                      <span>{m.downloadCount || 0} downloads</span>
                    </div>
                  </div>
                  <a
                    href={m.fileUrl}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-[#E11D2A] hover:border-red-300 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Training Videos Section */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-slate-100 text-[#0B132B] flex items-center justify-center">
                  <PlayCircle className="h-4 w-4 text-[#E11D2A]" />
                </div>
                <h3 className="font-bold text-[#0B132B] text-base">Video Masterclasses</h3>
              </div>
              <Link href="/resume-builder" className="text-xs font-semibold text-[#0B132B] hover:text-[#E11D2A]">
                View all
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(data?.recentVideos && data.recentVideos.length > 0
                ? data.recentVideos
                : [
                    {
                      id: 1,
                      title: "Mastering the Modern Resume",
                      duration: "14:20",
                      videoUrl: "https://www.youtube.com/embed/BYUy1yvjHxE",
                      thumbnailUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500&auto=format&fit=crop&q=80",
                    },
                    {
                      id: 2,
                      title: "ATS Optimization Masterclass",
                      duration: "18:45",
                      videoUrl: "https://www.youtube.com/embed/Tt08KmFfIYQ",
                      thumbnailUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&auto=format&fit=crop&q=80",
                    },
                  ]
              ).map((v: any) => (
                <div
                  key={v.id}
                  onClick={() => setActiveVideoModal(v.videoUrl)}
                  className="group cursor-pointer rounded-xl border border-slate-200 overflow-hidden hover:border-[#E11D2A] transition-all flex flex-col justify-between"
                >
                  <div className="relative h-28 w-full bg-slate-900 overflow-hidden">
                    <img
                      src={v.thumbnailUrl || "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=500&auto=format&fit=crop&q=80"}
                      alt={v.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <div className="h-9 w-9 rounded-full bg-white/95 text-[#E11D2A] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <PlayCircle className="h-5 w-5 fill-current" />
                      </div>
                    </div>
                    <span className="absolute bottom-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/70 text-white">
                      {v.duration}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-[#E11D2A] transition-colors">
                      {v.title}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Click to play masterclass</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal Player */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-3xl bg-black rounded-2xl overflow-hidden shadow-2xl">
            <button
              onClick={() => setActiveVideoModal(null)}
              className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold hover:bg-white/40 cursor-pointer"
            >
              ✕ Close
            </button>
            <div className="aspect-video w-full">
              <iframe
                src={activeVideoModal}
                title="Training Masterclass"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
