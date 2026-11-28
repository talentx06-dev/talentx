"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  UserCircle,
  GraduationCap,
  Save,
  CheckCircle2,
  BookOpen,
  Calendar,
  Sparkles,
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading: authLoading, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    course: "",
    department: "",
    rollNumber: "",
    cgpa: "",
    graduationYear: "",
    backlogs: "0",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/profile");
      return;
    }

    if (user) {
      api<{ profile: any }>("/student/profile")
        .then((res) => {
          const p = res.profile;
          setFormData({
            fullName: user.fullName || "",
            course: p?.course || "B.Tech Computer Science & Engineering",
            department: p?.department || "Computer Science",
            rollNumber: p?.rollNumber || "TX2026CSE042",
            cgpa: p?.cgpa ? String(p.cgpa) : "8.85",
            graduationYear: p?.graduationYear ? String(p.graduationYear) : "2026",
            backlogs: p?.backlogs !== undefined ? String(p.backlogs) : "0",
            bio: p?.bio || "",
          });
        })
        .catch((err) => console.error("Failed to load profile:", err))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(false);

    try {
      await api("/student/profile", {
        method: "PUT",
        body: JSON.stringify({
          fullName: formData.fullName,
          course: formData.course,
          department: formData.department,
          rollNumber: formData.rollNumber,
          cgpa: formData.cgpa ? parseFloat(formData.cgpa) : undefined,
          graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : undefined,
          backlogs: formData.backlogs ? parseInt(formData.backlogs) : 0,
          bio: formData.bio,
        }),
      });

      updateUser({ fullName: formData.fullName });
      setSuccessMessage(true);
      setTimeout(() => setSuccessMessage(false), 4000);
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-slate-600">Loading student profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 shadow-xs">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-[#E11D2A] to-[#0B132B] flex items-center justify-center text-white font-bold text-2xl shadow-sm uppercase">
              {user?.fullName?.charAt(0) || "S"}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E11D2A]">
                Academic Profile
              </span>
              <h1 className="text-2xl font-bold text-slate-900">{user?.fullName}</h1>
              <p className="text-xs text-slate-500">{user?.email} • {user?.mobile}</p>
            </div>
          </div>

          {successMessage && (
            <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              Academic profile details updated successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Roll Number / Student ID</label>
                <input
                  type="text"
                  required
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Degree / Course</label>
                <input
                  type="text"
                  required
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Department / Specialization</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Cumulative CGPA (out of 10.0)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Graduation Year</label>
                <input
                  type="number"
                  value={formData.graduationYear}
                  onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Active Backlogs</label>
                <input
                  type="number"
                  min="0"
                  value={formData.backlogs}
                  onChange={(e) => setFormData({ ...formData, backlogs: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Career Objective / Bio</label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Brief summary of your technical interests and placement objectives..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 focus:border-[#E11D2A] focus:ring-1 focus:ring-red-500/20 outline-none resize-none"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white font-bold text-xs shadow-md shadow-red-600/25 active:scale-[0.98] transition-colors cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving Changes..." : "Save Profile Details"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
