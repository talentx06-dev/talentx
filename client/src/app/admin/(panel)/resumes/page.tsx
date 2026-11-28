"use client";

import { useEffect, useState, useRef } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import {
  FileText,
  PlusCircle,
  Trash2,
  Download,
  Eye,
  Search,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Upload,
  Check,
} from "lucide-react";

interface ResumeTemplate {
  id: number;
  title: string;
  description: string | null;
  category: string;
  targetRole: string;
  fileUrl: string;
  previewImageUrl: string | null;
  downloadCount: number;
  isActive: boolean;
  createdAt: string;
}

export default function AdminResumesPage() {
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<ResumeTemplate | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technical",
    targetRole: "",
    fileUrl: "/sample-resumes/software-engineer-resume.pdf",
    previewImageUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80",
  });

  // Local file upload states & refs
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadedPdfName, setUploadedPdfName] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedImageName, setUploadedImageName] = useState<string | null>(null);

  const handleFileUpload = async (
    file: File,
    folder: "resumes" | "thumbnails",
    onSuccess: (url: string, filename: string) => void,
    setLoadingState: (loading: boolean) => void
  ) => {
    setLoadingState(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", folder);

      const res = await fetch("/api/admin/tallentx/upload-file", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }

      onSuccess(json.url, file.name);
      showNotification(`"${file.name}" uploaded successfully!`);
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(err.message || "Failed to upload file. Please try again.");
    } finally {
      setLoadingState(false);
    }
  };

  const handlePdfFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFileUpload(
      file,
      "resumes",
      (url, name) => {
        setFormData((prev) => ({ ...prev, fileUrl: url }));
        setUploadedPdfName(name);
      },
      setUploadingPdf
    );
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFileUpload(
      file,
      "thumbnails",
      (url, name) => {
        setFormData((prev) => ({ ...prev, previewImageUrl: url }));
        setUploadedImageName(name);
      },
      setUploadingImage
    );
  };

  const loadTemplates = () => {
    setLoading(true);
    setError(null);
    api<{ templates: ResumeTemplate[] }>("/admin/tallentx/resumes")
      .then((res) => {
        setTemplates(res.templates || []);
      })
      .catch((err) => {
        console.error("Failed to load templates:", err);
        setError(err?.message || "Failed to load resume templates from database.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/admin/tallentx/resumes", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      setShowAddModal(false);
      setFormData({
        title: "",
        description: "",
        category: "Technical",
        targetRole: "",
        fileUrl: "/sample-resumes/software-engineer-resume.pdf",
        previewImageUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80",
      });
      setUploadedPdfName(null);
      setUploadedImageName(null);
      showNotification("New resume template uploaded successfully! Synced to Student Portal.");
      loadTemplates();
    } catch (err: any) {
      console.error("Failed to create template:", err);
      alert(err?.message || "Failed to upload resume template.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTemplate = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}"? This will immediately remove it from the Student Portal as well.`)) {
      return;
    }
    try {
      await api(`/admin/tallentx/resumes/${id}`, { method: "DELETE" });
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      showNotification(`"${title}" deleted successfully from database and student portal.`);
    } catch (e: any) {
      console.error("Failed to delete template:", e);
      alert(e?.message || "Failed to delete template. Please try again.");
    }
  };

  const categories = ["All", "Technical", "Management", "Fresher"];

  const filteredTemplates = templates.filter((t) => {
    const matchesCategory =
      selectedCategory === "All" || t.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.targetRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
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
        title="Sample Resume Formats & Templates"
        description="Manage verified, ATS-friendly resume formats across technical, management and fresher categories. Any changes made here immediately sync to the Student Resume Builder."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadTemplates}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
              title="Refresh database"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Upload Sample Resume
            </button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#E11D2A] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search formats or roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 rounded-xl border border-slate-200 bg-slate-50/50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#E11D2A] focus:bg-white"
          />
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            <p className="text-xs text-rose-800 font-medium">{error}</p>
          </div>
          <button
            onClick={loadTemplates}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-16 flex flex-col items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-[#E11D2A]" />
            <p className="mt-3 text-xs text-slate-500 font-medium">Fetching resume templates from database…</p>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-2xs">
            <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-700 font-bold">No resume formats match your criteria.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {templates.length === 0
                ? "No templates in database. Click 'Upload Sample Resume' above to create one."
                : "Try switching category filters or clearing your search term."}
            </p>
          </div>
        ) : (
          filteredTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Visual Thumbnail */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100 flex items-center justify-center">
                  <img
                    src={
                      tpl.previewImageUrl ||
                      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80"
                    }
                    alt={tpl.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900/85 text-white backdrop-blur-xs">
                      {tpl.category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/95 text-white backdrop-blur-xs flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      ATS 95+
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <span className="text-[10px] font-bold text-[#E11D2A] uppercase tracking-wider block">
                    {tpl.targetRole}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-[#E11D2A] transition-colors">
                    {tpl.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {tpl.description || "ATS-optimized single-column campus resume format."}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{tpl.downloadCount || 0} student downloads</span>
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full">
                      ● Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <a
                    href={tpl.fileUrl}
                    download
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteTemplate(tpl.id, tpl.title)}
                  className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  title="Delete Resume Format"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Upload New Resume Format</h3>
                <p className="text-xs text-slate-500 mt-0.5">Template will appear in Resume Builder for all students</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTemplate} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Template Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modern Full Stack Developer Resume"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white"
                  >
                    <option value="Technical">Technical</option>
                    <option value="Management">Management</option>
                    <option value="Fresher">Fresher</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Job Role</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Engineer"
                    value={formData.targetRole}
                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              {/* Preview Image URL (Thumbnail) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Preview Image URL (Thumbnail)</label>
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="h-3 w-3" />
                    {uploadingImage ? "Uploading..." : "Browse Image"}
                  </button>
                  <input
                    type="file"
                    ref={imageInputRef}
                    accept="image/*"
                    onChange={handleImageFileSelect}
                    className="hidden"
                  />
                </div>
                {uploadedImageName && (
                  <div className="mb-1.5 flex items-center justify-between px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] text-emerald-800">
                    <span className="flex items-center gap-1.5 truncate">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>Uploaded: <strong>{uploadedImageName}</strong></span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-medium">Ready</span>
                  </div>
                )}
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/... or browse local file"
                  value={formData.previewImageUrl}
                  onChange={(e) => setFormData({ ...formData, previewImageUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] font-mono text-[11px]"
                />
              </div>

              {/* PDF File Path / Download URL */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">PDF File Path / Download URL</label>
                  <button
                    type="button"
                    onClick={() => pdfInputRef.current?.click()}
                    disabled={uploadingPdf}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-[#E11D2A] bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="h-3 w-3" />
                    {uploadingPdf ? "Uploading PDF..." : "Browse Local PDF File"}
                  </button>
                  <input
                    type="file"
                    ref={pdfInputRef}
                    accept=".pdf,application/pdf"
                    onChange={handlePdfFileSelect}
                    className="hidden"
                  />
                </div>
                {uploadedPdfName && (
                  <div className="mb-1.5 flex items-center justify-between px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] text-emerald-800">
                    <span className="flex items-center gap-1.5 truncate">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>Uploaded: <strong>{uploadedPdfName}</strong></span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-medium">Ready</span>
                  </div>
                )}
                <input
                  type="text"
                  required
                  placeholder="/sample-resumes/software-engineer-resume.pdf or browse local PDF"
                  value={formData.fileUrl}
                  onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] font-mono text-[11px]"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Click <strong>Browse Local PDF File</strong> to choose a PDF from your PC, or manually paste / edit any URL.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Format features and ATS parse highlights..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-[#E11D2A] resize-none"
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
                  className="px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Uploading..." : "Save Resume Format"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resume Format Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
            {/* Modal Header */}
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
                    Campus Candidate • student@talentx.com • (+91) 98765-43210 • LinkedIn / GitHub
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
              <span className="text-xs text-slate-500 font-medium">Synced with Student Portal</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteTemplate(previewTemplate.id, previewTemplate.title);
                    setPreviewTemplate(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Format
                </button>
                <a
                  href={previewTemplate.fileUrl}
                  download
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-md cursor-pointer transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
