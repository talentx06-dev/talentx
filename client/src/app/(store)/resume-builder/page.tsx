"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { ResumeTemplate, TrainingVideo } from "@/types";
import {
  FileText,
  PlayCircle,
  Download,
  Eye,
  Filter,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowDownToLine,
  Share2,
  ShieldCheck,
  Search,
} from "lucide-react";

export default function ResumeBuilderPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [videos, setVideos] = useState<TrainingVideo[]>([]);
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<ResumeTemplate | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/resume-builder");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    api<{ videos: TrainingVideo[]; templates: ResumeTemplate[] }>("/resume-builder")
      .then((res) => {
        setVideos(res.videos || []);
        setTemplates(res.templates || []);
      })
      .catch((err) => console.error("Failed to load resume builder data:", err))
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

  const handleDownload = async (template: ResumeTemplate) => {
    try {
      await api(`/resume-builder/resumes/${template.id}/download`, { method: "POST" });
      setTemplates((prev) =>
        prev.map((t) => (t.id === template.id ? { ...t, downloadCount: t.downloadCount + 1 } : t))
      );
    } catch (e) {
      console.error("Failed to track download count:", e);
    }
    // Trigger download
    const link = document.createElement("a");
    link.href = template.fileUrl;
    link.download = `${template.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const categories = ["All", "Technical", "Management", "Fresher"];

  const filteredTemplates = templates.filter((t) => {
    const matchesCategory = selectedCategory === "All" || t.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.targetRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* ─── Hero Header ─────────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0B132B] via-[#0F172A] to-[#1E293B] text-white py-12 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Resume Studio & Masterclasses
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            ATS-Optimized Resume Builder
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Craft high-converting, recruiter-approved resumes. Explore video masterclasses from recruitment specialists and download battle-tested resume templates designed for university placements.
          </p>
        </div>
      </section>

      {/* ─── Resume Templates Section ─────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#E11D2A]" />
              Sample Resume Formats
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Role-specific, single-column formats with proven ATS parse scores
            </p>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#E11D2A] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#E11D2A] hover:bg-red-50/50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search formats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 sm:w-56 rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20"
              />
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="py-16 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent mx-auto" />
            <p className="mt-3 text-xs text-slate-500">Loading templates...</p>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 mt-6 p-8">
            <FileText className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="mt-3 text-sm font-semibold text-slate-700">No resume formats found</p>
            <p className="text-xs text-slate-500 mt-1">Try selecting another category or clear your search query.</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between hover:border-red-300"
              >
                <div>
                  {/* Thumbnail / Header */}
                  <div className="relative h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100 flex items-center justify-center">
                    <img
                      src={
                        template.previewImageUrl ||
                        "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80"
                      }
                      alt={template.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white backdrop-blur-xs">
                        {template.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/90 text-white backdrop-blur-xs flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        ATS 95+
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    <span className="text-[10px] font-bold text-[#E11D2A] uppercase tracking-wider block">
                      {template.targetRole}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-[#E11D2A] transition-colors">
                      {template.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {template.description ||
                        "Tailored placement resume format highlighting technical projects, key competencies, and quantifiable metrics."}
                    </p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-5 pb-5 pt-2 border-t border-slate-100/80 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400 font-medium">
                    {template.downloadCount} downloads
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(template)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(template)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs active:scale-[0.98] transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ─── Training Videos Section ─────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16">
        <div className="pb-4 border-b border-slate-200">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <PlayCircle className="h-5 w-5 text-[#E11D2A]" />
            Resume Building Training Masterclasses
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Watch recruiter-led video tutorials on formatting, Google XYZ bullets, and ATS optimization
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div
              key={video.id}
              onClick={() => setActiveVideoUrl(video.videoUrl)}
              className="group cursor-pointer bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between hover:border-red-300"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={
                      video.thumbnailUrl ||
                      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80"
                    }
                    alt={video.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-85"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="h-12 w-12 rounded-full bg-white/95 text-[#E11D2A] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <PlayCircle className="h-6 w-6 fill-current" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 text-xs font-bold px-2 py-0.5 rounded bg-black/75 text-white flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {video.duration}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#E11D2A] transition-colors line-clamp-2">
                    {video.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {video.description || "Video masterclass explaining key resume sections and recruiter best practices."}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <span className="text-xs font-bold text-[#E11D2A] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Watch Video Lesson →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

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
                title="Resume Training Video"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* ─── Resume Format Preview Modal ─────────────────────────────── */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#E11D2A] border border-red-200">
                  {previewTemplate.category}
                </span>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{previewTemplate.title}</h3>
                <p className="text-xs text-slate-500">Target Role: {previewTemplate.targetRole}</p>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Document Preview Content */}
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 text-xs text-slate-700">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 font-sans">
                <div className="border-b border-slate-200 pb-3 text-center">
                  <h4 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                    {previewTemplate.targetRole} Profile Sample
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Campus Candidate • roll@university.edu • (+91) 98765-43210 • LinkedIn / GitHub
                  </p>
                </div>

                <div>
                  <h5 className="font-bold text-[#0B132B] uppercase tracking-wider text-[11px] border-b border-red-200 pb-1">
                    Education & Academics
                  </h5>
                  <p className="mt-1 font-semibold text-slate-800">
                    B.Tech in Computer Science & Engineering (2022 - 2026)
                  </p>
                  <p className="text-slate-600 text-[11px]">Cumulative GPA: 8.85 / 10.0 • Clean Academic Record</p>
                </div>

                <div>
                  <h5 className="font-bold text-[#0B132B] uppercase tracking-wider text-[11px] border-b border-red-200 pb-1">
                    Technical Core Competencies
                  </h5>
                  <p className="mt-1 text-slate-700 leading-relaxed">
                    Languages: TypeScript, JavaScript, Python, SQL, C++
                    <br />
                    Frameworks & Tools: Next.js 16, React 19, Node.js, PostgreSQL, Docker, Git, CI/CD
                  </p>
                </div>

                <div>
                  <h5 className="font-bold text-[#0B132B] uppercase tracking-wider text-[11px] border-b border-red-200 pb-1">
                    Key Projects & Placement Portfolio
                  </h5>
                  <p className="mt-1 font-semibold text-slate-800">
                    Placement & Talent Assessment Portal (TalentX)
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 text-[11px] mt-1">
                    <li>Engineered timed quiz execution engine with real-time score calculation and answer analytics.</li>
                    <li>Integrated role-based access control (RBAC) and high-concurrency PostgreSQL relational storage.</li>
                    <li>Built interactive resume preview and download pipeline for campus candidates.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Ready for immediate PDF download</span>
              <button
                type="button"
                onClick={() => {
                  handleDownload(previewTemplate);
                  setPreviewTemplate(null);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-md cursor-pointer transition-colors"
              >
                <Download className="h-4 w-4" />
                Download PDF Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
