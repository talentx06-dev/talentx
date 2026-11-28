"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import {
  TrendingUp,
  Building2,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Edit,
  PlusCircle,
  Trash2,
  Search,
  RefreshCw,
  AlertCircle,
  UserCheck,
  Send,
  MessageSquare,
} from "lucide-react";

interface PlacementApplication {
  id: number;
  studentName?: string | null;
  studentEmail?: string | null;
  company: string;
  role: string;
  package: string;
  appliedDate: string;
  status: string; // Selected | Pending | Rejected | Shortlisted
  round: string;
  feedback?: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminPlacementsPage() {
  const [placements, setPlacements] = useState<PlacementApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Edit / Status Update Modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusForm, setStatusForm] = useState({
    company: "",
    role: "",
    package: "",
    status: "Pending",
    round: "",
    feedback: "",
    studentName: "",
  });

  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createForm, setCreateForm] = useState({
    company: "",
    role: "",
    package: "₹8.0 LPA",
    appliedDate: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    status: "Pending",
    round: "Technical Interview Round 1 Scheduled",
    feedback: "Profile verified by TPO and scheduled for first round technical screening.",
    studentName: "Rahul Sharma",
    studentEmail: "student@talentx.com",
  });

  // Deleting
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchPlacements = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api<{ placements: PlacementApplication[] }>("/admin/tallentx/placements");
      setPlacements(res.placements || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load placement applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleOpenStatusModal = (item: PlacementApplication) => {
    setUpdatingId(item.id);
    setStatusForm({
      company: item.company,
      role: item.role,
      package: item.package,
      status: item.status,
      round: item.round,
      feedback: item.feedback || "",
      studentName: item.studentName || "Rahul Sharma",
    });
    setShowStatusModal(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingId) return;

    try {
      setStatusSubmitting(true);
      await api(`/admin/tallentx/placements/${updatingId}`, {
        method: "PUT",
        body: JSON.stringify({
          status: statusForm.status,
          round: statusForm.round,
          feedback: statusForm.feedback,
          package: statusForm.package,
          company: statusForm.company,
          role: statusForm.role,
        }),
      });

      showToast(`Status updated to "${statusForm.status}" successfully!`);
      setShowStatusModal(false);
      setUpdatingId(null);
      fetchPlacements();
    } catch (err: any) {
      showToast(err?.message || "Failed to update placement status");
    } finally {
      setStatusSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (id: number, newStatus: string) => {
    try {
      await api(`/admin/tallentx/placements/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });
      showToast(`Placement status updated to "${newStatus}"!`);
      setPlacements((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
      );
    } catch (err: any) {
      showToast(err?.message || "Failed to update status");
      fetchPlacements();
    }
  };

  const handleCreatePlacement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.company || !createForm.role || !createForm.package) {
      showToast("Please fill in required fields.");
      return;
    }

    try {
      setCreateSubmitting(true);
      await api("/admin/tallentx/placements", {
        method: "POST",
        body: JSON.stringify(createForm),
      });

      showToast("New placement application recorded!");
      setShowCreateModal(false);
      fetchPlacements();
    } catch (err: any) {
      showToast(err?.message || "Failed to create placement record");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleDeletePlacement = async (id: number, company: string, role: string) => {
    if (!window.confirm(`Delete placement application record for "${role} at ${company}"?`)) {
      return;
    }

    try {
      setDeletingId(id);
      await api(`/admin/tallentx/placements/${id}`, {
        method: "DELETE",
      });
      showToast(`Deleted application for "${company}".`);
      setPlacements((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      showToast(err?.message || "Failed to delete placement record");
      fetchPlacements();
    } finally {
      setDeletingId(null);
    }
  };

  const filteredPlacements = placements.filter((item) => {
    const matchesSearch =
      item.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.studentName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.round.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Tracking & Status Management"
        description="Update student application status (Selected, Pending, Rejected), interview round schedules, and recruiter feedback notes in real time."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchPlacements}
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
              Add Placement Record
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

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company, role, or student name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#E11D2A]"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {["ALL", "Selected", "Pending", "Rejected"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#0B132B] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status === "ALL" ? "All Applications" : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications List matching Image 1 layout */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <RefreshCw className="h-8 w-8 text-[#E11D2A] animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading placement tracking records…</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-red-900">{error}</p>
          <button
            onClick={fetchPlacements}
            className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : filteredPlacements.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <TrendingUp className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No placement records found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Click 'Add Placement Record' to add a student placement tracking application.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPlacements.map((item) => {
            const isSelected = item.status === "Selected";
            const isRejected = item.status === "Rejected";
            const isPending = item.status === "Pending";

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex-1">
                  {/* Status Pills */}
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        isSelected
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : isRejected
                          ? "bg-rose-50 text-rose-800 border-rose-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {isSelected ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : isRejected ? (
                        <XCircle className="h-3.5 w-3.5 text-rose-600" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      {item.status}
                    </span>

                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                      {item.round}
                    </span>

                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Package: {item.package}
                    </span>

                    {item.studentName && (
                      <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md">
                        Student: <strong className="text-slate-800">{item.studentName}</strong>
                      </span>
                    )}
                  </div>

                  {/* Role Title */}
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">{item.role}</h3>

                  <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5 text-slate-700 font-semibold">
                      <Building2 className="h-4 w-4 text-[#E11D2A]" />
                      {item.company}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Applied on: {item.appliedDate}
                    </span>
                  </div>

                  {/* Recruiter Feedback / Status Note Box */}
                  <div className="mt-3 p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs">
                    <span className="font-bold text-slate-800 block mb-0.5">
                      Recruiter Feedback / Status Note:
                    </span>
                    <span className="text-slate-600 leading-relaxed">
                      {item.feedback || "No additional feedback provided yet."}
                    </span>
                  </div>
                </div>

                {/* Admin Status Controls on Right */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2 shrink-0 pt-2 lg:pt-0">
                  {/* Quick Status Select */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400">Status:</span>
                    <select
                      value={item.status}
                      onChange={(e) => handleQuickStatusChange(item.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#E11D2A] cursor-pointer"
                    >
                      <option value="Selected">Selected</option>
                      <option value="Pending">Pending</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleOpenStatusModal(item)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B132B] hover:bg-[#1C2541] text-white text-xs font-bold transition-all cursor-pointer shadow-2xs"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit Details & Note
                  </button>

                  <button
                    onClick={() => handleDeletePlacement(item.id, item.company, item.role)}
                    disabled={deletingId === item.id}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    {deletingId === item.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── EDIT DETAILS & FEEDBACK MODAL ───────────────────── */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-[#0B132B]">Update Placement Status & Feedback</h3>
                <p className="text-xs text-slate-500">
                  Update candidate outcome, interview round status, and recruiter notes
                </p>
              </div>
              <button
                onClick={() => setShowStatusModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={statusForm.company}
                    onChange={(e) => setStatusForm({ ...statusForm, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Role / Designation</label>
                  <input
                    type="text"
                    required
                    value={statusForm.role}
                    onChange={(e) => setStatusForm({ ...statusForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Current Placement Status *</label>
                  <select
                    value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-[#E11D2A] focus:outline-none bg-white text-slate-800"
                  >
                    <option value="Selected">Selected (Offer Released / Hired)</option>
                    <option value="Pending">Pending (Interview / Rounds in Progress)</option>
                    <option value="Rejected">Rejected (Did Not Clear Round)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Package / CTC</label>
                  <input
                    type="text"
                    required
                    value={statusForm.package}
                    onChange={(e) => setStatusForm({ ...statusForm, package: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Interview Round / Status Badge *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Offer Letter Released, Technical Interview Round 2 Scheduled, Technical Screening Round"
                  value={statusForm.round}
                  onChange={(e) => setStatusForm({ ...statusForm, round: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Recruiter Feedback / Status Note
                </label>
                <textarea
                  rows={3}
                  placeholder="Enter detailed feedback, reason for outcome, or next scheduled round instructions..."
                  value={statusForm.feedback}
                  onChange={(e) => setStatusForm({ ...statusForm, feedback: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none leading-relaxed"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  This note is displayed to the student in their placement tracker.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusSubmitting}
                  className="px-6 py-2 rounded-xl bg-[#E11D2A] text-white font-bold shadow-xs hover:bg-[#C91824] transition-all disabled:opacity-50"
                >
                  {statusSubmitting ? "Saving…" : "Save Status & Feedback"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── CREATE PLACEMENT RECORD MODAL ───────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-[#0B132B]">Add Student Placement Application</h3>
                <p className="text-xs text-slate-500">Record a new application outcome in the tracker</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePlacement} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Infosys, Wipro, Capgemini"
                    value={createForm.company}
                    onChange={(e) => setCreateForm({ ...createForm, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Role / Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Specialist Programmer"
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Status *</label>
                  <select
                    value={createForm.status}
                    onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-[#E11D2A] focus:outline-none bg-white text-slate-800"
                  >
                    <option value="Selected">Selected</option>
                    <option value="Pending">Pending</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Package *</label>
                  <input
                    type="text"
                    required
                    value={createForm.package}
                    onChange={(e) => setCreateForm({ ...createForm, package: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Round / Badge *</label>
                  <input
                    type="text"
                    required
                    value={createForm.round}
                    onChange={(e) => setCreateForm({ ...createForm, round: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Applied Date *</label>
                  <input
                    type="text"
                    required
                    value={createForm.appliedDate}
                    onChange={(e) => setCreateForm({ ...createForm, appliedDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#E11D2A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Recruiter Feedback / Status Note</label>
                <textarea
                  rows={3}
                  value={createForm.feedback}
                  onChange={(e) => setCreateForm({ ...createForm, feedback: e.target.value })}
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
                  {createSubmitting ? "Creating…" : "Add Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
