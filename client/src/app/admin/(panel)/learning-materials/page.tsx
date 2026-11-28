"use client";

import { useEffect, useState, useRef } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import {
  Download,
  PlusCircle,
  Trash2,
  FileText,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Search,
  Upload,
  Check,
} from "lucide-react";

export default function AdminLearningMaterialsPage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedModule, setSelectedModule] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    fileUrl: "/sample-resumes/fullstack-handbook.pdf",
    fileType: "PDF",
    fileSize: "2.5 MB",
    moduleType: "TECHNICAL_SKILLS" as "GENERAL_SKILLS" | "TECHNICAL_SKILLS" | "EMPLOYABILITY_SKILLS" | "RESUME_BUILDER",
  });

  // Local file upload states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "materials");

      const res = await fetch("/api/admin/tallentx/upload-file", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to upload file");
      }

      const sizeStr = file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

      setFormData((prev) => ({
        ...prev,
        fileUrl: json.url,
        fileSize: sizeStr,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
      }));
      setUploadedFileName(file.name);
      showNotification(`"${file.name}" uploaded successfully!`);
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(err.message || "Failed to upload file. Please try again.");
    } finally {
      setUploadingFile(false);
    }
  };

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadMaterials = () => {
    setLoading(true);
    setError(null);
    api<{ materials: any[] }>("/admin/tallentx/materials")
      .then((res) => setMaterials(res.materials || []))
      .catch((err) => {
        console.error("Failed to load materials:", err);
        setError(err?.message || "Failed to load learning materials from database.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/admin/tallentx/materials", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      setShowAddModal(false);
      setFormData({
        title: "",
        description: "",
        fileUrl: "/sample-resumes/fullstack-handbook.pdf",
        fileType: "PDF",
        fileSize: "2.5 MB",
        moduleType: "TECHNICAL_SKILLS",
      });
      setUploadedFileName(null);
      showNotification("Learning material uploaded! Synced to Student Learning Hub.");
      loadMaterials();
    } catch (err: any) {
      console.error("Failed to upload material:", err);
      alert(err?.message || "Failed to upload learning material.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMaterial = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This will immediately remove it from the Student Portal as well.`)) return;
    try {
      await api(`/admin/tallentx/materials/${id}`, { method: "DELETE" });
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      showNotification(`"${title}" deleted from database and student portal.`);
    } catch (e: any) {
      console.error("Failed to delete material:", e);
      alert(e?.message || "Failed to delete material.");
    }
  };

  const modules = ["All", "General Skills", "Technical Skills", "Employability Skills"];

  const filteredMaterials = materials.filter((m) => {
    const matchesModule =
      selectedModule === "All" ||
      m.moduleType?.replace(/_/g, " ").toLowerCase() === selectedModule.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.description && m.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesModule && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader
        title="Learning Materials & PDF Handbooks"
        description="Upload revision sheets, formula cheat sheets, and interview primers for student download. Changes immediately reflect in Student Learning Hub."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadMaterials}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Upload PDF Material
            </button>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1">
          {modules.map((mod) => (
            <button
              key={mod}
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedModule === mod
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {mod}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 rounded-xl border border-slate-200 bg-slate-50/50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-emerald-600 focus:bg-white"
          />
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            <p className="text-xs text-rose-800 font-medium">{error}</p>
          </div>
          <button
            onClick={loadMaterials}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-600" />
            <p className="mt-3 text-xs text-slate-500 font-medium">Loading course materials…</p>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8">
            <FileText className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No materials match your filter.</p>
            <p className="text-xs text-slate-400 mt-1">Click &quot;Upload PDF Material&quot; above to add handbooks.</p>
          </div>
        ) : (
          filteredMaterials.map((mat) => (
            <div
              key={mat.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {mat.moduleType?.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {mat.fileSize || "2 MB"}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{mat.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{mat.description}</p>
                <div className="mt-3 text-[10px] text-slate-400">
                  <span>{mat.downloadCount || 0} student downloads</span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <a
                  href={mat.fileUrl}
                  download
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF Download
                </a>
                <button
                  type="button"
                  onClick={() => handleDeleteMaterial(mat.id, mat.title)}
                  className="p-1.5 rounded-md hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  title="Delete Material"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Material Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Upload Learning Material</h3>
            <p className="text-xs text-slate-500 mt-0.5">Appears immediately under the selected module for all students</p>

            <form onSubmit={handleCreateMaterial} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resource Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master SQL & Relational Queries Handbook"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Skill Module</label>
                  <select
                    value={formData.moduleType}
                    onChange={(e: any) => setFormData({ ...formData, moduleType: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value="GENERAL_SKILLS">General Skills</option>
                    <option value="TECHNICAL_SKILLS">Technical Skills</option>
                    <option value="EMPLOYABILITY_SKILLS">Employability Skills</option>
                    <option value="RESUME_BUILDER">Resume Studio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">File Size Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. 2.5 MB"
                    value={formData.fileSize}
                    onChange={(e) => setFormData({ ...formData, fileSize: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* File URL / Download Path & Local File Browser */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">PDF File Path / Download URL</label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingFile}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="h-3 w-3" />
                    {uploadingFile ? "Uploading PDF..." : "Browse Local PDF File"}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.doc,.docx,application/pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
                {uploadedFileName && (
                  <div className="mb-1.5 flex items-center justify-between px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] text-emerald-800">
                    <span className="flex items-center gap-1.5 truncate">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>Uploaded: <strong>{uploadedFileName}</strong></span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-medium">Ready</span>
                  </div>
                )}
                <input
                  type="text"
                  required
                  placeholder="/sample-resumes/fullstack-handbook.pdf or browse local PDF"
                  value={formData.fileUrl}
                  onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-emerald-600 font-mono text-[11px]"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Click <strong>Browse Local PDF File</strong> to choose from your PC, or manually paste / update any URL.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Key topics and formulas included in this primer..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-emerald-600 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Uploading..." : "Save PDF Material"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
