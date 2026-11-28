import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/queries";
import {
  FileText,
  BookOpen,
  Briefcase,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Brain,
  Clock,
  Check,
  CheckCircle2,
  Users,
  Award,
  ChevronRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/60">
      {/* ─── Hero Section ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B132B] via-[#0F172A] to-[#1E293B] text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(225,29,42,0.18),transparent_50%)] pointer-events-none" />
        <div className="mx-auto max-w-7xl relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider mb-6">
            <Sparkles className="h-4 w-4" />
            Next-Gen Placement Preparation
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Elevate Your Career with <span className="text-[#E11D2A]">Talent</span><span className="text-white">X</span>
          </h1>

          <p className="mt-4 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            A comprehensive talent development platform empowering students with ATS resume templates, interactive cognitive assessments, and corporate placement training.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white font-bold text-sm shadow-lg shadow-red-600/30 active:scale-[0.98] transition-all text-center"
            >
              Get Started as Student
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm backdrop-blur-sm active:scale-[0.98] transition-all text-center"
            >
              Student Login
            </Link>
            <Link
              href="/admin/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#0B132B]/80 hover:bg-[#0B132B] text-slate-300 hover:text-white border border-slate-700/80 font-semibold text-xs transition-colors text-center"
            >
              Admin Portal →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 4 Core Modules Section ───────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-widest font-bold text-[#E11D2A]">Unified Architecture</span>
          <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold text-[#0B132B] tracking-tight">
            Designed for End-to-End Placement Success
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Four targeted pillars helping you bridge the gap between academic education and corporate recruitment expectations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Resume Builder */}
          <Link
            href="/login?redirect=/resume-builder"
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-lg hover:border-[#E11D2A] transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-[#E11D2A] to-rose-600 text-white flex items-center justify-center shadow-sm">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#E11D2A] border border-red-200/60">
                  Sign In to Open
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] group-hover:text-[#E11D2A] transition-colors">
                Resume Builder
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Streamline your resume creation with verified templates for Software Engineers, Data Analysts, and Management Trainees. Includes video masterclasses on beating ATS filters.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E11D2A] group-hover:text-[#C91824]">
                Explore Resumes & Videos <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="text-[10px] font-semibold text-slate-400 group-hover:text-slate-600">
                Click to access
              </span>
            </div>
          </Link>

          {/* Card 2: Learning Hub */}
          <Link
            href="/login?redirect=/learning-hub"
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-lg hover:border-slate-400 transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-[#0B132B] to-slate-800 text-white flex items-center justify-center shadow-sm">
                  <BookOpen className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-[#0B132B] border border-slate-200">
                  Sign In to Open
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] group-hover:text-[#E11D2A] transition-colors">
                Learning Hub
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Comprehensive skill tracks: General Skills (Aptitude, Logical Reasoning, Critical Thinking), Technical Engineering, and Corporate Employability.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B132B] group-hover:text-[#E11D2A]">
                Browse Learning Hub <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="text-[10px] font-semibold text-slate-400 group-hover:text-slate-600">
                Click to access
              </span>
            </div>
          </Link>

          {/* Card 3: Job Opportunities (Active Module) */}
          <Link
            href="/jobs"
            className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-slate-300 transition-all group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                  Live Drives
                </span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-[#E11D2A] transition-colors">Job Opportunities</h3>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Upcoming campus recruitment drives, company profiles, CTC packages, eligibility criteria, and application tracking.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B132B] group-hover:text-[#E11D2A]">
                Explore Drives <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                Live Portal
              </span>
            </div>
          </Link>

          {/* Card 4: Placement Tracking (Active Tracker) */}
          <Link
            href="/placements"
            className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-slate-300 transition-all group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  Live Status
                </span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-[#E11D2A] transition-colors">Placement Tracking</h3>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Track status across interviews, rounds, selection and feedback logs. Keep track of offer letters and placement metrics.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B132B] group-hover:text-[#E11D2A]">
                View Status <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                Live Portal
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
