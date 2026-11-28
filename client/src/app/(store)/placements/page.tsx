"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Calendar,
  Sparkles,
  RefreshCw,
  AlertCircle,
  FileText,
  Search,
} from "lucide-react";

interface PlacementApplication {
  id: number;
  company: string;
  role: string;
  appliedDate: string;
  status: string; // Selected | Pending | Rejected
  round: string;
  package: string;
  feedback?: string | null;
}

export default function PlacementTrackingPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [applications, setApplications] = useState<PlacementApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOffer, setSelectedOffer] = useState<PlacementApplication | null>(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api<{ placements: PlacementApplication[] }>("/placements");
      setApplications(res.placements || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load placement applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/placements");
    } else if (user) {
      fetchApplications();
    }
  }, [user, authLoading, router]);

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-slate-600">Checking authentication…</p>
      </div>
    );
  }

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.round.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* ─── Hero Header ────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0B132B] via-[#1C2541] to-[#0B132B] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Student Placement Tracker
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Placement Tracking & Application Status
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Monitor real-time progress across recruitment drives, interview round evaluations, offer letters, and corporate recruiter feedback.
          </p>
        </div>
      </section>

      {/* ─── Tracking Table / Cards matching Image 1 ────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {/* Search & Status Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#E11D2A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {["ALL", "Selected", "Pending", "Rejected"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#0B132B] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status === "ALL" ? "All Applications" : status}
              </button>
            ))}
            <button
              onClick={fetchApplications}
              title="Refresh applications"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-16 text-center shadow-xs">
            <RefreshCw className="h-8 w-8 text-[#E11D2A] animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">Loading placement tracking updates…</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 rounded-3xl border border-red-200 p-8 text-center">
            <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-red-900">{error}</p>
            <button
              onClick={fetchApplications}
              className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-16 text-center shadow-xs">
            <TrendingUp className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No applications found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              You haven't applied to any drives matching this filter. Explore the campus drives section to submit your resume.
            </p>
            <Link
              href="/jobs"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B132B] text-white text-xs font-bold hover:bg-[#1C2541]"
            >
              Explore Campus Drives →
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredApplications.map((item) => {
              const isSelected = item.status === "Selected";
              const isRejected = item.status === "Rejected";

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex-1">
                    {/* Status Badges Matching Reference */}
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold ${
                          isSelected
                            ? "bg-emerald-100 text-emerald-800"
                            : isRejected
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isSelected ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : isRejected ? (
                          <XCircle className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {item.status}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                        {item.round}
                      </span>
                    </div>

                    {/* Role Title */}
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">{item.role}</h3>

                    {/* Company, Date, Package */}
                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1 text-slate-700 font-semibold">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {item.company}
                      </span>
                      <span>Applied on: {item.appliedDate}</span>
                      <span>Package: {item.package}</span>
                    </div>

                    {/* Recruiter Feedback / Status Note Box */}
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs">
                      <span className="font-bold text-slate-700">Recruiter Feedback / Status Note: </span>
                      <span className="text-slate-600 leading-relaxed">{item.feedback}</span>
                    </div>
                  </div>

                  {/* Action Button on Right (Matching Image 1) */}
                  <div className="shrink-0 pt-2 md:pt-0">
                    {isRejected ? (
                      <Link
                        href="/learning-hub#general-skills"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-colors"
                      >
                        Practice Aptitude Test →
                      </Link>
                    ) : isSelected ? (
                      <button
                        type="button"
                        onClick={() => setSelectedOffer(item)}
                        className="px-6 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                      >
                        View Offer Details
                      </button>
                    ) : (
                      <span className="inline-flex items-center px-5 py-2 rounded-full text-xs font-bold text-white bg-blue-600 shadow-2xs">
                        Interview in Progress
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Offer Letter Details Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-150">
            <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="text-xl font-bold text-[#0B132B]">
              Campus Placement Offer Released!
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Congratulations! Your offer for <strong className="text-slate-900">{selectedOffer.role}</strong> at <strong className="text-slate-900">{selectedOffer.company}</strong> has been confirmed by the TPO placement cell.
            </p>

            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Company:</span>
                <span className="font-bold text-slate-900">{selectedOffer.company}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Role:</span>
                <span className="font-bold text-slate-900">{selectedOffer.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Annual CTC Package:</span>
                <span className="font-bold text-emerald-800 text-sm">{selectedOffer.package}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Selection Round:</span>
                <span className="font-medium text-slate-700">{selectedOffer.round}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Please contact the Training & Placement Office (TPO) for signing the formal acceptance letter.
            </p>

            <button
              onClick={() => setSelectedOffer(null)}
              className="w-full py-2.5 rounded-xl bg-[#0B132B] text-white font-bold text-xs hover:bg-[#1C2541] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
