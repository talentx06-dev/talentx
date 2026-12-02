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

export default function AdminResumeVideosPage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    videoUrl: "",
    thumbnailUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80",
    duration: "15:00",
    moduleType: "RESUME_BUILDER" as const,
  });

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadVideos = () => {
    setLoading(true);
    setError(null);
    api<{ videos: any[] }>("/admin/tallentx/videos?moduleType=RESUME_BUILDER")
      .then((res) => setVideos(res.videos || []))
      .catch((err) => {
        console.error("Failed to load videos:", err);
        setError(err?.message || "Failed to load resume training videos.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVideos();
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
        thumbnailUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80",
        duration: "15:00",
        moduleType: "RESUME_BUILDER",
      });
      showNotification("Video masterclass uploaded! Synced to student Resume Builder.");
      loadVideos();
    } catch (err: any) {
      console.error("Failed to create video:", err);
      alert(err?.message || "Failed to upload video masterclass.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVideo = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}"? This will immediately remove it from the Student Portal as well.`)) return;
    try {
      await api(`/admin/tallentx/videos/${id}`, { method: "DELETE" });
      setVideos((prev) => prev.filter((v) => v.id !== id));
      showNotification(`"${title}" deleted from database and student portal.`);
    } catch (e: any) {
      console.error("Failed to delete video:", e);
      alert(e?.message || "Failed to delete video.");
    }
  };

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
        title="Resume Builder Training Videos"
        description="Upload and organize video masterclasses on ATS resume optimization and recruiter interviews. Directly synced with Student Resume Builder."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadVideos}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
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
              Upload Video Lesson
            </button>
          </div>
        }
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            <p className="text-xs text-rose-800 font-medium">{error}</p>
          </div>
          <button
            onClick={loadVideos}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-[#E11D2A]" />
            <p className="mt-3 text-xs text-slate-500 font-medium">Loading training videos…</p>
          </div>
        ) : videos.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-2xs">
            <PlayCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No training videos uploaded yet.</p>
            <p className="text-xs text-slate-400 mt-1">Click &quot;Upload Video Lesson&quot; above to add masterclasses.</p>
          </div>
        ) : (
          videos.map((vid) => (
            <div
              key={vid.id}
              className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-900 group">
                  <img
                    src={
                      vid.thumbnailUrl ||
                      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80"
                    }
                    alt={vid.title}
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setActiveVideoUrl(vid.videoUrl)}
                      className="h-11 w-11 rounded-full bg-white/95 text-[#E11D2A] flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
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
                  className="text-xs font-semibold text-[#E11D2A] hover:underline flex items-center gap-1 cursor-pointer"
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
              <span className="text-xs font-semibold text-slate-300">Video Lesson Player</span>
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
                title="Training Video"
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
            <h3 className="text-base font-bold text-slate-900">Upload Resume Masterclass Video</h3>
            <p className="text-xs text-slate-500 mt-0.5">Appears in student Resume Studio</p>

            <form onSubmit={handleCreateVideo} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Video Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Masterclass: Beating the ATS Screening Algorithms"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Video URL (Embed/YouTube)</label>
                  <input
                    type="text"
                    required
                    placeholder="https://www.youtube.com/embed/..."
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration Tag</label>
                  <input
                    type="text"
                    placeholder="15:00"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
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
                accent="red"
                previewType="image"
                helperText="Click Upload Thumbnail to choose an image from your device, or paste any image URL."
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Overview of recruiter takeaways in this lesson..."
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
                  {submitting ? "Uploading..." : "Save Masterclass Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
