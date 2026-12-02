"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { FileOrUrlInput } from "@/components/admin/FileOrUrlInput";
import { api } from "@/lib/api";
import {
  PlayCircle,
  PlusCircle,
  Trash2,
  Clock,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function AdminLearningVideosPage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [selectedModule, setSelectedModule] = useState<string>("All");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    videoUrl: "",
    thumbnailUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
    duration: "20:00",
    moduleType: "GENERAL_SKILLS" as "GENERAL_SKILLS" | "TECHNICAL_SKILLS" | "EMPLOYABILITY_SKILLS",
    categoryId: undefined as number | undefined,
    subcategoryId: undefined as number | undefined,
  });

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api<{ videos: any[] }>("/admin/tallentx/videos"),
      api<{ categories: any[] }>("/admin/tallentx/categories"),
    ])
      .then(([vRes, cRes]) => {
        const learningVids = (vRes.videos || []).filter((v) => v.moduleType !== "RESUME_BUILDER");
        setVideos(learningVids);
        setCategories(cRes.categories || []);
      })
      .catch((err) => {
        console.error("Failed to load videos:", err);
        setError(err?.message || "Failed to load learning videos.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/admin/tallentx/videos", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      setShowAddModal(false);
      setFormData({
        title: "",
        description: "",
        videoUrl: "",
        thumbnailUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
        duration: "20:00",
        moduleType: "GENERAL_SKILLS",
        categoryId: undefined,
        subcategoryId: undefined,
      });
      showNotification("Learning video uploaded! Synced with Student Learning Hub.");
      loadData();
    } catch (err: any) {
      console.error("Failed to create video:", err);
      alert(err?.message || "Failed to upload video.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVideo = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This will immediately remove it from the Student Portal as well.`)) return;
    try {
      await api(`/admin/tallentx/videos/${id}`, { method: "DELETE" });
      setVideos((prev) => prev.filter((v) => v.id !== id));
      showNotification(`"${title}" deleted from database and student portal.`);
    } catch (e: any) {
      console.error("Failed to delete video:", e);
      alert(e?.message || "Failed to delete video.");
    }
  };

  const modules = ["All", "General Skills", "Technical Skills", "Employability Skills"];

  const filteredVideos = videos.filter((v) => {
    if (selectedModule === "All") return true;
    return v.moduleType?.replace(/_/g, " ").toLowerCase() === selectedModule.toLowerCase();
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
        title="Learning Hub Video Tutorials"
        description="Publish interactive video masterclasses across technical, general, and employability modules. Syncs instantly with student portal."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Upload Video Tutorial
            </button>
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
        {modules.map((mod) => (
          <button
            key={mod}
            onClick={() => setSelectedModule(mod)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedModule === mod
                ? "bg-indigo-600 text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            {mod}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            <p className="text-xs text-rose-800 font-medium">{error}</p>
          </div>
          <button
            onClick={loadData}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
            <p className="mt-3 text-xs text-slate-500 font-medium">Loading video tutorials…</p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-2xs">
            <PlayCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No video tutorials found for this module.</p>
            <p className="text-xs text-slate-400 mt-1">Click &quot;Upload Video Tutorial&quot; above to add one.</p>
          </div>
        ) : (
          filteredVideos.map((vid) => (
            <div
              key={vid.id}
              className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-900 group">
                  <img
                    src={
                      vid.thumbnailUrl ||
                      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80"
                    }
                    alt={vid.title}
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs">
                      {vid.moduleType?.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setActiveVideoUrl(vid.videoUrl)}
                      className="h-11 w-11 rounded-full bg-white/95 text-indigo-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
                    >
                      <PlayCircle className="h-6 w-6 fill-current" />
                    </button>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded bg-black/75 text-white flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {vid.duration}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{vid.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{vid.description}</p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveVideoUrl(vid.videoUrl)}
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Watch Video
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteVideo(vid.id, vid.title)}
                  className="p-1.5 rounded-md hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  title="Delete Video"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Video Modal Player */}
      {activeVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <div className="flex items-center justify-between p-3 bg-slate-950 text-white border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-300">Video Tutorial Player</span>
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

      {/* Upload Video Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Upload Learning Video Tutorial</h3>
            <p className="text-xs text-slate-500 mt-0.5">Appears immediately in Student Learning Hub</p>

            <form onSubmit={handleCreateVideo} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tutorial Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Masterclass: Dynamic Programming Patterns"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Video URL (YouTube/Embed)</label>
                <input
                  type="text"
                  required
                  placeholder="https://www.youtube.com/embed/..."
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-600 font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Skill Module</label>
                  <select
                    value={formData.moduleType}
                    onChange={(e: any) => setFormData({ ...formData, moduleType: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-600 bg-white"
                  >
                    <option value="GENERAL_SKILLS">General Skills</option>
                    <option value="TECHNICAL_SKILLS">Technical Skills</option>
                    <option value="EMPLOYABILITY_SKILLS">Employability Skills</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration Tag</label>
                  <input
                    type="text"
                    placeholder="20:00"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <FileOrUrlInput
                label="Thumbnail Image / URL"
                value={formData.thumbnailUrl}
                onChange={(url) => setFormData({ ...formData, thumbnailUrl: url })}
                folder="thumbnails"
                accept="image/*"
                buttonLabel="Upload Thumbnail"
                uploadingLabel="Uploading..."
                placeholder="Upload a thumbnail image or paste URL..."
                accent="indigo"
                previewType="image"
                helperText="Click Upload Thumbnail to choose an image from your device, or paste any image URL."
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Summary of concepts explained in this video..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-indigo-600 resize-none"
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
                  className="px-5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Uploading..." : "Save Tutorial Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
