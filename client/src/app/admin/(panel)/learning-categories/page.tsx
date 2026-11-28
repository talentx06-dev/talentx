"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import {
  FolderIcon,
  PlusCircle,
  Trash2,
  Layers,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function AdminLearningCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [subFormData, setSubFormData] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "Brain",
  });

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadCategories = () => {
    setLoading(true);
    setError(null);
    api<{ categories: any[] }>("/admin/tallentx/categories")
      .then((res) => setCategories(res.categories || []))
      .catch((err) => {
        console.error("Failed to load categories:", err);
        setError(err?.message || "Failed to load skill categories.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreateSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatId) return;

    try {
      await api("/admin/tallentx/subcategories", {
        method: "POST",
        body: JSON.stringify({
          categoryId: selectedCatId,
          ...subFormData,
          slug: subFormData.slug || subFormData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        }),
      });
      setShowAddSubModal(false);
      setSubFormData({ name: "", slug: "", description: "", icon: "Brain" });
      showNotification("New track created! Synced to student Learning Hub.");
      loadCategories();
    } catch (e: any) {
      console.error("Failed to create subcategory:", e);
      alert(e?.message || "Failed to add new subcategory track.");
    }
  };

  const handleDeleteSubcategory = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete the track "${name}"? All associated materials and quizzes will be removed.`)) return;
    try {
      await api(`/admin/tallentx/subcategories/${id}`, { method: "DELETE" });
      showNotification(`Track "${name}" deleted.`);
      loadCategories();
    } catch (e: any) {
      console.error("Failed to delete subcategory:", e);
      alert(e?.message || "Failed to delete track.");
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete category "${name}" and all its tracks? This will immediately remove it from the Student Portal.`)) return;
    try {
      await api(`/admin/tallentx/categories/${id}`, { method: "DELETE" });
      showNotification(`Category "${name}" deleted.`);
      loadCategories();
    } catch (e: any) {
      console.error("Failed to delete category:", e);
      alert(e?.message || "Failed to delete category.");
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
        title="Learning Hub Categories & Tracks"
        description="Organize skill categories, create dynamic technical courses, and manage employability training modules. Changes made here immediately sync with student portal."
        actions={
          <button
            type="button"
            onClick={loadCategories}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            <p className="text-xs text-rose-800 font-medium">{error}</p>
          </div>
          <button
            onClick={loadCategories}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-8">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-[#E11D2A]" />
            <p className="mt-3 text-xs text-slate-500 font-medium">Loading skill categories…</p>
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    {cat.moduleType}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCatId(cat.id);
                      setShowAddSubModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Track
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.subcategories && cat.subcategories.length > 0 ? (
                  cat.subcategories.map((sub: any) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">{sub.name}</h4>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubcategory(sub.id, sub.name)}
                            className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                            title="Delete Track"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{sub.description}</p>
                      </div>
                      <span className="mt-3 text-[10px] font-mono text-[#E11D2A] block">
                        /{sub.slug}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full py-4 text-xs text-slate-400 italic">
                    No subcategories added yet. Click &quot;Add Track&quot; above.
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Subcategory Modal */}
      {showAddSubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Add New Skill Subcategory</h3>
            <p className="text-xs text-slate-500 mt-0.5">Will be immediately visible on student Learning Hub</p>

            <form onSubmit={handleCreateSubcategory} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Track Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cloud Computing & DevOps"
                  value={subFormData.name}
                  onChange={(e) => setSubFormData({ ...subFormData, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug</label>
                <input
                  type="text"
                  placeholder="cloud-computing-devops"
                  value={subFormData.slug}
                  onChange={(e) => setSubFormData({ ...subFormData, slug: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Core competencies and skills covered..."
                  value={subFormData.description}
                  onChange={(e) => setSubFormData({ ...subFormData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-[#E11D2A] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save Track
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
