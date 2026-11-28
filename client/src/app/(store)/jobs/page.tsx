"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Send,
  RefreshCw,
  AlertCircle,
  FileText,
  UserCheck,
} from "lucide-react";

interface JobDrive {
  id: number;
  title: string;
  company: string;
  companyLogo?: string | null;
  package: string;
  location: string;
  eligibility: string;
  driveDate: string;
  status: string;
  evaluatedSkills: string[] | any;
  description?: string | null;
  applyUrl?: string | null;
  assessmentSlug?: string | null;
  isActive: boolean;
}

export default function JobOpportunitiesPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [drives, setDrives] = useState<JobDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Application state
  const [appliedJobs, setAppliedJobs] = useState<number[]>([]);
  const [applyingJobId, setApplyingJobId] = useState<number | null>(null);
  const [successModalJob, setSuccessModalJob] = useState<JobDrive | null>(null);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      setError(null);
      const [jobsRes, placementsRes] = await Promise.all([
        api<{ jobs: JobDrive[] }>("/jobs"),
        api<{ placements: any[] }>("/placements").catch(() => ({ placements: [] })),
      ]);

      const fetchedJobs = jobsRes.jobs || [];
      setDrives(fetchedJobs);

      // Check which jobs this student has already applied for
      if (placementsRes.placements && placementsRes.placements.length > 0) {
        const appliedIds: number[] = [];
        for (const job of fetchedJobs) {
          const matchingApp = placementsRes.placements.find(
            (p: any) =>
              p.company.toLowerCase() === job.company.toLowerCase() &&
              p.role.toLowerCase() === job.title.toLowerCase()
          );
          if (matchingApp) {
            appliedIds.push(job.id);
          }
        }
        setAppliedJobs(appliedIds);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load campus drives.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/jobs");
    } else if (user) {
      fetchDrives();
    }
  }, [user, authLoading, router]);

  const handleApplyViaTpo = async (job: JobDrive) => {
    try {
      setApplyingJobId(job.id);
      await api("/jobs", {
        method: "POST",
        body: JSON.stringify({
          jobId: job.id,
          notes: "Applied via student portal",
        }),
      });

      setAppliedJobs((prev) => [...prev, job.id]);
      setSuccessModalJob(job);
    } catch (err: any) {
      alert(err?.message || "Could not submit application. Please check your network or try again.");
    } finally {
      setApplyingJobId(null);
    }
  };

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-slate-600">Checking authorization…</p>
      </div>
    );
  }

  const filteredDrives = drives.filter((drive) => {
    const matchesSearch =
      drive.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.eligibility.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || drive.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24">
      {/* ─── Hero Header ────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0B132B] via-[#1C2541] to-[#0B132B] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-400/30 text-red-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Campus Placement & Career Hub
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Job Opportunities & Campus Drives
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Verified recruitment notifications from premier corporate partners. Review eligibility criteria, compensation packages, and test requirements. Complete assessments on TalentX for priority placement shortlisting.
          </p>
        </div>
      </section>

      {/* ─── Main Content Container ──────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search drives by company, role, or eligibility..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#E11D2A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {["ALL", "Upcoming Campus Drive", "Registration Open", "Shortlisting Underway"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#0B132B] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status === "ALL" ? "All Drives" : status}
              </button>
            ))}
            <button
              onClick={fetchDrives}
              title="Refresh drives"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Drives List */}
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-16 text-center shadow-xs">
            <RefreshCw className="h-8 w-8 text-[#E11D2A] animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">Loading verified campus drives…</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 rounded-3xl border border-red-200 p-8 text-center">
            <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-red-900">{error}</p>
            <button
              onClick={fetchDrives}
              className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredDrives.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-16 text-center shadow-xs">
            <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No campus drives found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              There are currently no active drives matching your filter criteria. Check back shortly as new drives are scheduled weekly.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredDrives.map((drive) => {
              const skills = Array.isArray(drive.evaluatedSkills)
                ? drive.evaluatedSkills
                : typeof drive.evaluatedSkills === "string"
                ? JSON.parse(drive.evaluatedSkills || "[]")
                : [];

              const hasApplied = appliedJobs.includes(drive.id);

              return (
                <div
                  key={drive.id}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  {/* Left Information Section */}
                  <div className="flex-1">
                    {/* Status & Package Badges */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                        {drive.status}
                      </span>
                      <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
                        Package: {drive.package}
                      </span>
                    </div>

                    {/* Role Title */}
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B132B] tracking-tight">
                      {drive.title}
                    </h2>

                    {/* Company, Location & Drive Date Line with Icons */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium">
                      <span className="flex items-center gap-1.5 text-slate-800 font-semibold">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        {drive.company}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {drive.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        Drive Date: {drive.driveDate}
                      </span>
                    </div>

                    {/* Eligibility Criteria Callout Box (Exact match to screenshot) */}
                    <div className="mt-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 text-xs">
                      <span className="font-bold text-slate-800 block mb-1">Eligibility Criteria:</span>
                      <span className="text-slate-600 leading-relaxed font-normal">{drive.eligibility}</span>
                    </div>

                    {/* Evaluated Skills Pill Badges */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 mr-1">Evaluated Skills:</span>
                      {skills.map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {drive.description && (
                      <p className="mt-3 text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {drive.description}
                      </p>
                    )}
                  </div>

                  {/* Right Action Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 pt-2 lg:pt-0">
                    {hasApplied ? (
                      <div className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Applied via TPO
                      </div>
                    ) : (
                      <button
                        onClick={() => handleApplyViaTpo(drive)}
                        disabled={applyingJobId === drive.id}
                        className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#0B132B] hover:bg-[#1C2541] text-white font-bold text-sm shadow-xs active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                      >
                        {applyingJobId === drive.id ? "Submitting…" : "Apply via TPO"}
                      </button>
                    )}

                    <Link
                      href={`/assessments/${drive.assessmentSlug || "critical-thinking"}`}
                      className="inline-flex items-center justify-center px-7 py-2.5 rounded-full border border-slate-300 hover:border-[#0B132B] hover:bg-slate-50 text-slate-800 font-bold text-xs active:scale-[0.98] transition-all cursor-pointer gap-1"
                    >
                      Prepare Assessment →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── Application Confirmation Modal ─────────────────── */}
      {successModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-150">
            <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="text-xl font-bold text-[#0B132B]">
              Application Submitted!
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Your application for <strong className="text-slate-900">{successModalJob.title}</strong> at <strong className="text-slate-900">{successModalJob.company}</strong> has been submitted to the Training & Placement Cell.
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span>Drive Date:</span>
                <span className="font-semibold text-slate-800">{successModalJob.driveDate}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>Compensation:</span>
                <span className="font-semibold text-emerald-700">{successModalJob.package}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>Candidate Name:</span>
                <span className="font-semibold text-slate-800">{user?.fullName || "Student"}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Make sure to complete the recommended preparation assessment before the screening rounds begin.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Link
                href="/placements"
                onClick={() => setSuccessModalJob(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#0B132B] text-white font-bold text-xs hover:bg-[#1C2541] transition-colors flex items-center justify-center gap-1"
              >
                View Placement Tracker →
              </Link>
              <Link
                href={`/assessments/${successModalJob.assessmentSlug || "critical-thinking"}`}
                onClick={() => setSuccessModalJob(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#E11D2A] text-white font-bold text-xs hover:bg-[#C91824] transition-colors flex items-center justify-center"
              >
                Start Preparation Test
              </Link>
              <button
                onClick={() => setSuccessModalJob(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
