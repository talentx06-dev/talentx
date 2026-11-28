"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  Sparkles,
  PlusCircle,
  Trash2,
  Edit,
  Search,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Tag,
  GraduationCap,
  TrendingUp,
} from "lucide-react";

interface JobOpportunity {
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
  createdAt: string;
  updatedAt: string;
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<JobOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    package: "",
    location: "",
    eligibility: "",
    driveDate: "",
    status: "Upcoming Campus Drive",
    skillsText: "",
    description: "",
    applyUrl: "",
    assessmentSlug: "critical-thinking",
  });

  // Edit Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState<number | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editJob, setEditJob] = useState({
    title: "",
    company: "",
    package: "",
    location: "",
    eligibility: "",
    driveDate: "",
    status: "Upcoming Campus Drive",
    skillsText: "",
    description: "",
    applyUrl: "",
    assessmentSlug: "critical-thinking",
    isActive: true,
  });

  // Delete State
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api<{ jobs: JobOpportunity[] }>("/admin/tallentx/jobs");
      setJobs(res.jobs || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load job opportunities");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJob.title || !newJob.company || !newJob.package || !newJob.location || !newJob.eligibility || !newJob.driveDate) {
      showToast("Please fill in all required fields.");
      return;
    }

    try {
      setCreateSubmitting(true);
      const evaluatedSkills = newJob.skillsText
        ? newJob.skillsText.split(",").map((s) => s.trim()).filter(Boolean)
        : ["Problem Solving", "Aptitude"];

      await api("/admin/tallentx/jobs", {
        method: "POST",
        body: JSON.stringify({
          title: newJob.title,
          company: newJob.company,
          package: newJob.package,
          location: newJob.location,
          eligibility: newJob.eligibility,
          driveDate: newJob.driveDate,
          status: newJob.status,
          evaluatedSkills,
          description: newJob.description || undefined,
          applyUrl: newJob.applyUrl || undefined,
          assessmentSlug: newJob.assessmentSlug || "critical-thinking",
        }),
      });

      showToast("Campus drive notification published successfully!");
      setShowCreateModal(false);
      setNewJob({
        title: "",
        company: "",
        package: "",
        location: "",
        eligibility: "",
        driveDate: "",
        status: "Upcoming Campus Drive",
        skillsText: "",
        description: "",
        applyUrl: "",
        assessmentSlug: "critical-thinking",
      });
      fetchJobs();
    } catch (err: any) {
      showToast(err?.message || "Failed to create job notification");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleOpenEdit = (job: JobOpportunity) => {
    setEditingJobId(job.id);
    const skills = Array.isArray(job.evaluatedSkills)
      ? job.evaluatedSkills.join(", ")
      : typeof job.evaluatedSkills === "string"
      ? job.evaluatedSkills
      : "";

    setEditJob({
      title: job.title,
      company: job.company,
      package: job.package,
      location: job.location,
      eligibility: job.eligibility,
      driveDate: job.driveDate,
      status: job.status,
      skillsText: skills,
      description: job.description || "",
      applyUrl: job.applyUrl || "",
      assessmentSlug: job.assessmentSlug || "critical-thinking",
      isActive: job.isActive,
    });
    setShowEditModal(true);
  };

  const handleUpdateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJobId) return;

    try {
      setEditSubmitting(true);
      const evaluatedSkills = editJob.skillsText
        ? editJob.skillsText.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

      await api(`/admin/tallentx/jobs/${editingJobId}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editJob.title,
          company: editJob.company,
          package: editJob.package,
          location: editJob.location,
          eligibility: editJob.eligibility,
          driveDate: editJob.driveDate,
          status: editJob.status,
          evaluatedSkills,
          description: editJob.description || undefined,
          applyUrl: editJob.applyUrl || undefined,
          assessmentSlug: editJob.assessmentSlug || "critical-thinking",
          isActive: editJob.isActive,
        }),
      });

      showToast("Job opportunity updated successfully!");
      setShowEditModal(false);
      setEditingJobId(null);
      fetchJobs();
    } catch (err: any) {
      showToast(err?.message || "Failed to update job notification");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleQuickJobStatusChange = async (id: number, newStatus: string) => {
    try {
      await api(`/admin/tallentx/jobs/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });
      showToast(`Drive status updated to "${newStatus}"!`);
      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, status: newStatus } : j))
      );
    } catch (err: any) {
      showToast(err?.message || "Failed to update drive status");
      fetchJobs();
    }
  };

  const handleDeleteJob = async (id: number, company: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${company} - ${title}"?\n\nThis will immediately remove it from the student portal.`)) {
      return;
    }

    try {
      setDeletingId(id);
      await api(`/admin/tallentx/jobs/${id}`, {
        method: "DELETE",
      });
      showToast(`Deleted "${company} - ${title}".`);
      setJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err: any) {
      showToast(err?.message || "Failed to delete job notification");
      fetchJobs();
    } finally {
      setDeletingId(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.eligibility.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Opportunities & Campus Drives"
        description="Publish, manage, edit, and delete campus placement notifications. Changes synchronize live with the student portal."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/placements"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <TrendingUp className="h-3.5 w-3.5 text-[#E11D2A]" />
              Placement Applications & Status →
            </Link>
            <button
              onClick={fetchJobs}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E11D2A] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#C91824] transition-all cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Post Campus Drive
            </button>
          </div>
        }
      />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-[#0B132B] px-4 py-3 text-xs font-semibold text-white shadow-lg animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company, title, location, or eligibility..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#E11D2A]"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {["ALL", "Upcoming Campus Drive", "Registration Open", "Shortlisting Underway"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#0B132B] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status === "ALL" ? "All Drives" : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Drives List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <RefreshCw className="h-8 w-8 text-[#E11D2A] animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading campus drives…</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-red-900">{error}</p>
          <button
            onClick={fetchJobs}
            className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No campus drives found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {searchQuery || statusFilter !== "ALL"
              ? "No drives match your current filters. Clear search or filters to see all."
              : "No campus job notifications have been added yet. Click 'Post Campus Drive' to publish your first drive."}
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#E11D2A] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#C91824]"
          >
            <PlusCircle className="h-4 w-4" />
            Post First Drive
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const skills = Array.isArray(job.evaluatedSkills)
              ? job.evaluatedSkills
              : typeof job.evaluatedSkills === "string"
              ? JSON.parse(job.evaluatedSkills || "[]")
              : [];

            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-start justify-between gap-5"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                      {job.status}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                      Package: {job.package}
                    </span>
                    {!job.isActive && (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        Hidden from Students
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">{job.title}</h3>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1.5 text-slate-800 font-semibold">
                      <Building2 className="h-4 w-4 text-[#E11D2A]" />
                      {job.company}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      Drive Date: {job.driveDate}
                    </span>
                  </div>

                  {/* Eligibility Box matching reference */}
                  <div className="mt-3.5 p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs">
                    <span className="font-bold text-slate-800 block mb-0.5">Eligibility Criteria:</span>
                    <span className="text-slate-600 leading-relaxed">{job.eligibility}</span>
                  </div>

                  {/* Evaluated Skills matching reference */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400 mr-1">Evaluated Skills:</span>
                    {skills.map((skill: string, idx: number) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {job.description && (
                    <p className="mt-2.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>
                  )}
                </div>

                {/* Actions: Quick Status & Edit/Delete (Admin Controls) */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2 shrink-0 pt-2 border-t lg:border-t-0 border-slate-100 min-w-[200px]">
                  {/* Inline Status Dropdown for Instant Admin Update */}
                  <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 shrink-0">Status:</span>
                    <select
                      value={job.status}
                      onChange={(e) => handleQuickJobStatusChange(job.id, e.target.value)}
                      className="w-full bg-white text-slate-800 text-xs font-semibold px-2 py-1 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#E11D2A] cursor-pointer"
                    >
                      <option value="Upcoming Campus Drive">Upcoming Campus Drive</option>
                      <option value="Registration Open">Registration Open</option>
                      <option value="Shortlisting Underway">Shortlisting Underway</option>
                      <option value="Drive Completed">Drive Completed</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleOpenEdit(job)}
                    className="flex-1 lg:w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#0B132B] transition-colors cursor-pointer"
                  >
                    <Edit className="h-3.5 w-3.5 text-slate-500" />
                    Edit Drive Details
                  </button>
                  <button
                    onClick={() => handleDeleteJob(job.id, job.company, job.title)}
                    disabled={deletingId === job.id}
                    className="flex-1 lg:w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    {deletingId === job.id ? "Deleting…" : "Delete Drive"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── CREATE MODAL ────────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-[#0B132B]">Post New Campus Drive</h3>
                <p className="text-xs text-slate-500">Add a verified placement recruitment notification for students</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google / Alphabet, Microsoft, Amazon"
                    value={newJob.company}
                    onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Job Role / Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Associate Software Engineer"
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Package / CTC *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ₹22 - 28 LPA"
                    value={newJob.package}
                    onChange={(e) => setNewJob({ ...newJob, package: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bengaluru / Hyderabad (Hybrid)"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Drive Date *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. December 15, 2026"
                    value={newJob.driveDate}
                    onChange={(e) => setNewJob({ ...newJob, driveDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Drive Status</label>
                  <select
                    value={newJob.status}
                    onChange={(e) => setNewJob({ ...newJob, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none bg-white"
                  >
                    <option value="Upcoming Campus Drive">Upcoming Campus Drive</option>
                    <option value="Registration Open">Registration Open</option>
                    <option value="Shortlisting Underway">Shortlisting Underway</option>
                    <option value="Drive Completed">Drive Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Eligibility Criteria *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. B.Tech CSE/IT, MCA • Minimum 8.0 CGPA • 0 Active Backlogs"
                  value={newJob.eligibility}
                  onChange={(e) => setNewJob({ ...newJob, eligibility: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Evaluated Skills (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Data Structures, Algorithms, System Design, Cognitive Assessment 80%+"
                  value={newJob.skillsText}
                  onChange={(e) => setNewJob({ ...newJob, skillsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">Separate evaluated competencies with commas</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Linked Assessment for Preparation</label>
                  <select
                    value={newJob.assessmentSlug}
                    onChange={(e) => setNewJob({ ...newJob, assessmentSlug: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none bg-white"
                  >
                    <option value="critical-thinking">Critical Thinking Assessment</option>
                    <option value="web-development">Web Development Assessment</option>
                    <option value="database-sql">Database & SQL Assessment</option>
                    <option value="python-data-science">Python & Data Science Assessment</option>
                    <option value="communication-skills">Communication Skills Assessment</option>
                    <option value="interview-preparation">Interview Preparation Assessment</option>
                    <option value="aptitude-logic">Aptitude & Logical Reasoning</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">External Registration URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://company.com/campus-drive"
                    value={newJob.applyUrl}
                    onChange={(e) => setNewJob({ ...newJob, applyUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Role Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Overview of the company, role responsibilities, interview rounds, and instructions..."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="px-6 py-2 rounded-xl bg-[#E11D2A] text-white font-bold shadow-xs hover:bg-[#C91824] transition-all disabled:opacity-50"
                >
                  {createSubmitting ? "Publishing…" : "Publish Campus Drive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── EDIT MODAL ──────────────────────────────────────── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-[#0B132B]">Edit Campus Drive</h3>
                <p className="text-xs text-slate-500">Update company package, eligibility, or skills</p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateJob} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={editJob.company}
                    onChange={(e) => setEditJob({ ...editJob, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Job Role / Title *</label>
                  <input
                    type="text"
                    required
                    value={editJob.title}
                    onChange={(e) => setEditJob({ ...editJob, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Package / CTC *</label>
                  <input
                    type="text"
                    required
                    value={editJob.package}
                    onChange={(e) => setEditJob({ ...editJob, package: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={editJob.location}
                    onChange={(e) => setEditJob({ ...editJob, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Drive Date *</label>
                  <input
                    type="text"
                    required
                    value={editJob.driveDate}
                    onChange={(e) => setEditJob({ ...editJob, driveDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Drive Status</label>
                  <select
                    value={editJob.status}
                    onChange={(e) => setEditJob({ ...editJob, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none bg-white"
                  >
                    <option value="Upcoming Campus Drive">Upcoming Campus Drive</option>
                    <option value="Registration Open">Registration Open</option>
                    <option value="Shortlisting Underway">Shortlisting Underway</option>
                    <option value="Drive Completed">Drive Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Eligibility Criteria *</label>
                <textarea
                  rows={2}
                  required
                  value={editJob.eligibility}
                  onChange={(e) => setEditJob({ ...editJob, eligibility: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Evaluated Skills (comma separated)</label>
                <input
                  type="text"
                  value={editJob.skillsText}
                  onChange={(e) => setEditJob({ ...editJob, skillsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Linked Assessment</label>
                  <select
                    value={editJob.assessmentSlug}
                    onChange={(e) => setEditJob({ ...editJob, assessmentSlug: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none bg-white"
                  >
                    <option value="critical-thinking">Critical Thinking Assessment</option>
                    <option value="web-development">Web Development Assessment</option>
                    <option value="database-sql">Database & SQL Assessment</option>
                    <option value="python-data-science">Python & Data Science Assessment</option>
                    <option value="communication-skills">Communication Skills Assessment</option>
                    <option value="interview-preparation">Interview Preparation Assessment</option>
                    <option value="aptitude-logic">Aptitude & Logical Reasoning</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={editJob.isActive}
                      onChange={(e) => setEditJob({ ...editJob, isActive: e.target.checked })}
                      className="rounded text-[#E11D2A] focus:ring-[#E11D2A] h-4 w-4"
                    />
                    Visible on Student Portal
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Role Description / Notes</label>
                <textarea
                  rows={2}
                  value={editJob.description}
                  onChange={(e) => setEditJob({ ...editJob, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="px-6 py-2 rounded-xl bg-[#0B132B] text-white font-bold shadow-xs hover:bg-[#1C2541] transition-all disabled:opacity-50"
                >
                  {editSubmitting ? "Updating…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
