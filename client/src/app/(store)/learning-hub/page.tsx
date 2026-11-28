"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  Brain,
  Code,
  Briefcase,
  PlayCircle,
  Download,
  Check,
  Clock,
  Sparkles,
  ArrowRight,
  Calculator,
  Compass,
  Puzzle,
  Globe,
  Database,
  Terminal,
  MessageSquare,
  Users,
  UserCheck,
  Bot,
  Award,
  Shield,
  FileText,
} from "lucide-react";

export default function LearningHubPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "general";
  const [activeTab, setActiveTab] = useState<"general" | "technical" | "employability">(
    initialTab as any
  );

  const [generalData, setGeneralData] = useState<any>(null);
  const [techData, setTechData] = useState<any>(null);
  const [empData, setEmpData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/learning-hub");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api<{ category: any }>("/learning-hub/general-skills"),
      api<{ category: any }>("/learning-hub/technical-skills"),
      api<{ category: any }>("/learning-hub/employability-skills"),
    ])
      .then(([g, t, e]) => {
        setGeneralData(g.category);
        setTechData(t.category);
        setEmpData(e.category);
      })
      .catch((err) => console.error("Failed to fetch learning hub data:", err))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-slate-600">Checking authentication…</p>
      </div>
    );
  }

  const getSubcategoryIcon = (slug: string) => {
    switch (slug) {
      case "aptitude":
        return <Calculator className="h-5 w-5 text-indigo-600" />;
      case "logical-reasoning":
        return <Puzzle className="h-5 w-5 text-amber-600" />;
      case "critical-thinking":
        return <Compass className="h-5 w-5 text-[#E11D2A]" />;
      case "web-development":
        return <Globe className="h-5 w-5 text-sky-600" />;
      case "python-data-science":
        return <Terminal className="h-5 w-5 text-emerald-600" />;
      case "database-sql":
        return <Database className="h-5 w-5 text-purple-600" />;
      case "communication-skills":
        return <MessageSquare className="h-5 w-5 text-blue-600" />;
      case "interview-preparation":
        return <UserCheck className="h-5 w-5 text-rose-600" />;
      case "group-discussion":
        return <Users className="h-5 w-5 text-teal-600" />;
      case "ai-interviews":
        return <Bot className="h-5 w-5 text-[#E11D2A]" />;
      default:
        return <Brain className="h-5 w-5 text-slate-600" />;
    }
  };

  const currentCategory =
    activeTab === "general" ? generalData : activeTab === "technical" ? techData : empData;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24">
      {/* ─── Hero Header ─────────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0B132B] via-[#0F172A] to-[#1E293B] text-white py-12 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Comprehensive Skill Tracks
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            TalentX Learning Hub
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Targeted training masterclasses, downloadable handbooks, and standardized assessments across General Cognitive Skills, Technical Engineering, and Corporate Employability.
          </p>

          {/* 3 Main Category Tabs */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab("general")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "general"
                  ? "bg-[#E11D2A] text-white shadow-md shadow-red-600/30"
                  : "bg-white/10 text-slate-200 hover:bg-white/15"
              }`}
            >
              <Brain className="h-4 w-4" />
              A. General Skills (Aptitude & Logic)
            </button>
            <button
              onClick={() => setActiveTab("technical")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "technical"
                  ? "bg-[#0B132B] text-white shadow-md shadow-slate-900/30 border border-slate-700"
                  : "bg-white/10 text-slate-200 hover:bg-white/15"
              }`}
            >
              <Code className="h-4 w-4" />
              B. Technical Skills
            </button>
            <button
              onClick={() => setActiveTab("employability")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "employability"
                  ? "bg-gradient-to-r from-[#E11D2A] to-rose-700 text-white shadow-md shadow-red-600/30"
                  : "bg-white/10 text-slate-200 hover:bg-white/15"
              }`}
            >
              <Briefcase className="h-4 w-4" />
              C. Employability Skills
            </button>
          </div>
        </div>
      </section>

      {/* ─── Main Content Area ───────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10">
        {loading ? (
          <div className="py-20 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent mx-auto" />
            <p className="mt-4 text-xs font-medium text-slate-600">Loading learning modules...</p>
          </div>
        ) : !currentCategory || !currentCategory.subcategories || currentCategory.subcategories.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 p-8">
            <p className="text-sm font-semibold text-slate-700">No modules available in this category yet.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {currentCategory.subcategories.map((sub: any) => (
              <div
                key={sub.id}
                id={sub.slug}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs scroll-mt-24"
              >
                {/* Subcategory Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 shadow-2xs">
                      {getSubcategoryIcon(sub.slug)}
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{sub.name}</h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{sub.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                      {sub.videos?.length || 0} Videos
                    </span>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                      {sub.materials?.length || 0} Materials
                    </span>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-red-50 text-[#E11D2A] border border-red-200">
                      {sub.assessments?.length || 0} Assessments
                    </span>
                  </div>
                </div>

                {/* 1. Assessments in this Subcategory (Styled like the Critical Thinking Screenshot!) */}
                {sub.assessments && sub.assessments.length > 0 && (
                  <div className="mt-8">
                    <p className="text-xs uppercase font-extrabold tracking-wider text-[#E11D2A] mb-4 flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5" />
                      Online Skill Assessments
                    </p>

                    <div className="space-y-6">
                      {sub.assessments.map((assessment: any) => {
                        const skills = Array.isArray(assessment.coveredSkills)
                          ? assessment.coveredSkills
                          : ["Problem Analysis", "Logic Deduction", "Assumption Checking", "Critical Evaluation"];

                        return (
                          <div
                            key={assessment.id}
                            className="bg-slate-50/70 rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs hover:border-red-300 transition-all"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                              <div className="flex-1">
                                {/* Badges Strip */}
                                <div className="flex flex-wrap items-center gap-2 mb-3">
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#E11D2A] text-xs font-semibold border border-red-200/60">
                                    <Brain className="h-3.5 w-3.5" />
                                    {assessment.skillCategory || "Cognitive ability"}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-[#0B132B] text-xs font-semibold">
                                    <Clock className="h-3.5 w-3.5" />
                                    {assessment.durationMinutes} min
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold">
                                    {assessment.difficulty || "Advanced"}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                                    {assessment.language || "English +6"}
                                  </span>
                                  {assessment.badgeText && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#E11D2A] text-xs font-semibold border border-red-200/60">
                                      <Sparkles className="h-3 w-3" />
                                      {assessment.badgeText}
                                    </span>
                                  )}
                                </div>

                                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                                  {assessment.title}
                                </h3>

                                <div className="mt-3">
                                  <p className="text-xs font-bold text-slate-900">
                                    Summary of the {assessment.title} test
                                  </p>
                                  <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-2xl">
                                    {assessment.summary}
                                  </p>
                                </div>

                                {/* Covered Skills Checklist */}
                                <div className="mt-4">
                                  <p className="text-xs font-bold text-slate-900 mb-2">Covered skills</p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                                    {skills.map((skill: string, idx: number) => (
                                      <div key={idx} className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-[#E11D2A] shrink-0" />
                                        <span>{skill}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Right Action Buttons */}
                              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 pt-2">
                                <Link
                                  href={`/assessments/${assessment.slug}`}
                                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/20 active:scale-[0.98] transition-all cursor-pointer"
                                >
                                  Start Assessment
                                </Link>
                                <Link
                                  href={`/assessments/${assessment.slug}#preview`}
                                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border-2 border-[#0B132B] bg-white hover:bg-[#0B132B] hover:text-white text-[#0B132B] font-bold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer"
                                >
                                  Preview questions
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Training Videos in this Subcategory */}
                {sub.videos && sub.videos.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-slate-100">
                    <p className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                      <PlayCircle className="h-3.5 w-3.5 text-[#E11D2A]" />
                      Training Videos & Preparation Lectures
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {sub.videos.map((vid: any) => (
                        <div
                          key={vid.id}
                          onClick={() => setActiveVideoUrl(vid.videoUrl)}
                          className="group cursor-pointer rounded-xl border border-slate-200 overflow-hidden bg-slate-50/50 hover:bg-white hover:border-red-300 transition-all flex flex-col justify-between"
                        >
                          <div className="relative h-32 w-full bg-slate-900 overflow-hidden">
                            <img
                              src={
                                vid.thumbnailUrl ||
                                "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=80"
                              }
                              alt={vid.title}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-85"
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <div className="h-10 w-10 rounded-full bg-white/95 text-[#E11D2A] flex items-center justify-center shadow group-hover:scale-110 transition-transform">
                                <PlayCircle className="h-5 w-5 fill-current" />
                              </div>
                            </div>
                            <span className="absolute bottom-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/75 text-white">
                              {vid.duration}
                            </span>
                          </div>
                          <div className="p-3">
                            <p className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-[#E11D2A] transition-colors">
                              {vid.title}
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{vid.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Downloadable Materials in this Subcategory */}
                {sub.materials && sub.materials.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-slate-100">
                    <p className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                      <Download className="h-3.5 w-3.5 text-emerald-600" />
                      Learning Materials & Handbooks
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sub.materials.map((mat: any) => (
                        <div
                          key={mat.id}
                          className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50"
                        >
                          <div className="min-w-0 flex-1 pr-3">
                            <p className="text-xs font-bold text-slate-800 truncate">{mat.title}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {mat.fileType || "PDF"} • {mat.fileSize || "2 MB"} • {mat.downloadCount || 0} downloads
                            </p>
                          </div>
                          <a
                            href={mat.fileUrl}
                            download
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-900 transition-colors"
                          >
                            <Download className="h-3.5 w-3.5" />
                            PDF
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── Video Modal Player ──────────────────────────────────────── */}
      {activeVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <div className="flex items-center justify-between p-3 bg-slate-950 text-white border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-300">Video Masterclass Player</span>
              <button
                onClick={() => setActiveVideoUrl(null)}
                className="px-2.5 py-1 rounded-md bg-white/10 text-white text-xs font-bold hover:bg-white/20 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
            <div className="aspect-video w-full">
              <iframe
                src={activeVideoUrl}
                title="Learning Video"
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
