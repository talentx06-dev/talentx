"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import {
  StarIcon,
  PlusCircle,
  Trash2,
  HelpCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  Eye,
  Check,
  Brain,
  RefreshCw,
  Edit,
  FolderIcon,
  Layers,
  AlertCircle,
  Search,
  Share2,
  Copy,
  Lock,
  Globe,
  Shuffle,
  Link2,
} from "lucide-react";

interface Subcategory {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  moduleType: string;
  subcategories: Subcategory[];
}

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAssessmentId, setEditingAssessmentId] = useState<number | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<any | null>(null);
  const [questionsModalOpen, setQuestionsModalOpen] = useState(false);

  // Share Test Link Modal (Google-Drive style)
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareAssessment, setShareAssessment] = useState<any | null>(null);
  const [shareIsPrivate, setShareIsPrivate] = useState(true);
  const [shareShuffle, setShareShuffle] = useState(true);
  const [shareAllowedEmails, setShareAllowedEmails] = useState("");
  const [savingShare, setSavingShare] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Filter & Search
  const [selectedModule, setSelectedModule] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // New Assessment Form
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    categoryId: "" as string | number,
    subcategoryId: "" as string | number,
    skillCategory: "Technical Engineering",
    durationMinutes: 15,
    difficulty: "INTERMEDIATE" as "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
    language: "English +6",
    badgeText: "Skill Certified",
    summary: "",
    coveredSkills: "",
    passingScore: 65,
    trainingVideoUrl: "",
    isPrivateLink: false,
    shuffleQuestions: true,
    allowedEmails: "",
  });

  // Edit Assessment Form
  const [editFormData, setEditFormData] = useState({
    title: "",
    slug: "",
    categoryId: "" as string | number,
    subcategoryId: "" as string | number,
    skillCategory: "Technical Engineering",
    durationMinutes: 15,
    difficulty: "INTERMEDIATE" as "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
    language: "English +6",
    badgeText: "",
    summary: "",
    coveredSkills: "",
    passingScore: 65,
    trainingVideoUrl: "",
    isPrivateLink: false,
    shuffleQuestions: true,
    allowedEmails: "",
  });

  // New Question Form
  const [newQuestion, setNewQuestion] = useState({
    questionText: "",
    marks: 1,
    explanation: "",
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    correctOptIndex: 0,
  });

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api<{ assessments: any[] }>("/admin/tallentx/assessments"),
      api<{ categories: Category[] }>("/admin/tallentx/categories"),
    ])
      .then(([assRes, catRes]) => {
        setAssessments(assRes.assessments || []);
        setCategories(catRes.categories || []);
      })
      .catch((err) => {
        console.error("Failed to load assessments:", err);
        setError(err?.message || "Failed to load assessments.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Category change in Create form -> auto-select first track
  const handleCreateCategoryChange = (catIdStr: string) => {
    const catId = catIdStr ? Number(catIdStr) : "";
    const chosenCat = categories.find((c) => c.id === catId);
    const firstSubId = chosenCat?.subcategories?.[0]?.id || "";

    // Set default skillCategory label based on module
    let defaultSkillCat = "Technical Engineering";
    if (chosenCat?.moduleType === "GENERAL_SKILLS") defaultSkillCat = "Cognitive ability";
    if (chosenCat?.moduleType === "EMPLOYABILITY_SKILLS") defaultSkillCat = "Corporate Employability";

    setFormData((prev) => ({
      ...prev,
      categoryId: catId,
      subcategoryId: firstSubId,
      skillCategory: defaultSkillCat,
    }));
  };

  // Handle Category change in Edit form -> auto-select first track
  const handleEditCategoryChange = (catIdStr: string) => {
    const catId = catIdStr ? Number(catIdStr) : "";
    const chosenCat = categories.find((c) => c.id === catId);
    const firstSubId = chosenCat?.subcategories?.[0]?.id || "";

    let defaultSkillCat = editFormData.skillCategory;
    if (chosenCat?.moduleType === "GENERAL_SKILLS") defaultSkillCat = "Cognitive ability";
    if (chosenCat?.moduleType === "TECHNICAL_SKILLS") defaultSkillCat = "Technical Engineering";
    if (chosenCat?.moduleType === "EMPLOYABILITY_SKILLS") defaultSkillCat = "Corporate Employability";

    setEditFormData((prev) => ({
      ...prev,
      categoryId: catId,
      subcategoryId: firstSubId,
      skillCategory: defaultSkillCat,
    }));
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showNotification("Please enter an Assessment Title.");
      return;
    }

    try {
      const slug = (
        formData.slug.trim() ||
        formData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") ||
        "assessment"
      ).replace(/^-+|-+$/g, "");

      const summary =
        formData.summary.trim() ||
        `Standardized assessment evaluating core knowledge and practical problem-solving in ${formData.title}.`;

      const skillsArray = formData.coveredSkills.trim()
        ? formData.coveredSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : ["Core Concepts", "Problem Solving"];

      await api("/admin/tallentx/assessments", {
        method: "POST",
        body: JSON.stringify({
          ...formData,
          categoryId: formData.categoryId ? Number(formData.categoryId) : undefined,
          subcategoryId: formData.subcategoryId ? Number(formData.subcategoryId) : undefined,
          durationMinutes: Number(formData.durationMinutes) || 15,
          passingScore: Number(formData.passingScore) || 65,
          slug,
          summary,
          coveredSkills: skillsArray,
        }),
      });

      setShowCreateModal(false);
      setFormData({
        title: "",
        slug: "",
        categoryId: "",
        subcategoryId: "",
        skillCategory: "Technical Engineering",
        durationMinutes: 15,
        difficulty: "INTERMEDIATE",
        language: "English +6",
        badgeText: "Skill Certified",
        summary: "",
        coveredSkills: "",
        passingScore: 65,
        trainingVideoUrl: "",
        isPrivateLink: false,
        shuffleQuestions: true,
        allowedEmails: "",
      });
      showNotification("New assessment created! Successfully linked to track.");
      loadData();
    } catch (err: any) {
      console.error("Failed to create assessment:", err);
      showNotification(err?.message || "Failed to create assessment.");
    }
  };

  // Open Edit Modal & Pre-fill
  const handleOpenEdit = (ass: any) => {
    setEditingAssessmentId(ass.id);
    const skillsText = Array.isArray(ass.coveredSkills)
      ? ass.coveredSkills.join(", ")
      : ass.coveredSkills || "";

    setEditFormData({
      title: ass.title || "",
      slug: ass.slug || "",
      categoryId: ass.categoryId || "",
      subcategoryId: ass.subcategoryId || "",
      skillCategory: ass.skillCategory || "Technical Engineering",
      durationMinutes: ass.durationMinutes || 15,
      difficulty: ass.difficulty || "INTERMEDIATE",
      language: ass.language || "English +6",
      badgeText: ass.badgeText || "",
      summary: ass.summary || "",
      coveredSkills: skillsText,
      passingScore: ass.passingScore || 60,
      trainingVideoUrl: ass.trainingVideoUrl || "",
      isPrivateLink: Boolean(ass.isPrivateLink),
      shuffleQuestions: ass.shuffleQuestions ?? true,
      allowedEmails: ass.allowedEmails || "",
    });
    setShowEditModal(true);
  };

  // Open Google-Drive-style Share Modal
  const handleOpenShare = (ass: any) => {
    setShareAssessment(ass);
    setShareIsPrivate(Boolean(ass.isPrivateLink));
    setShareShuffle(ass.shuffleQuestions ?? true);
    setShareAllowedEmails(ass.allowedEmails || "");
    setCopiedLink(false);
    setShareModalOpen(true);
  };

  const getShareUrl = (ass: any) => {
    if (!ass?.shareToken) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/test/${ass.shareToken}`;
  };

  const handleCopyShareLink = async (ass: any) => {
    const url = getShareUrl(ass);
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showNotification("Test invite link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      alert(`Copy this test link:\n${url}`);
    }
  };

  const handleSaveShareSettings = async (regenerateToken = false) => {
    if (!shareAssessment) return;
    setSavingShare(true);
    try {
      const res = await api<{ assessment: any }>(`/admin/tallentx/assessments/${shareAssessment.id}`, {
        method: "PUT",
        body: JSON.stringify({
          isPrivateLink: shareIsPrivate,
          shuffleQuestions: shareShuffle,
          allowedEmails: shareAllowedEmails,
          regenerateShareToken: regenerateToken,
        }),
      });
      setShareAssessment(res.assessment);
      setAssessments((prev) =>
        prev.map((a) => (a.id === res.assessment.id ? { ...a, ...res.assessment } : a))
      );
      showNotification(
        regenerateToken
          ? "New test link generated and settings saved!"
          : shareIsPrivate
          ? "Saved! Test is now link-only (hidden from general Learning Hub)."
          : "Saved! Test is now public in Learning Hub."
      );
    } catch (err: any) {
      console.error("Failed to save share settings:", err);
      alert(err?.message || "Failed to update sharing settings.");
    } finally {
      setSavingShare(false);
    }
  };

  const handleUpdateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssessmentId) return;

    try {
      const skillsArray = editFormData.coveredSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await api(`/admin/tallentx/assessments/${editingAssessmentId}`, {
        method: "PUT",
        body: JSON.stringify({
          ...editFormData,
          categoryId: editFormData.categoryId ? Number(editFormData.categoryId) : undefined,
          subcategoryId: editFormData.subcategoryId ? Number(editFormData.subcategoryId) : undefined,
          durationMinutes: Number(editFormData.durationMinutes),
          passingScore: Number(editFormData.passingScore),
          coveredSkills: skillsArray,
        }),
      });

      setShowEditModal(false);
      setEditingAssessmentId(null);
      showNotification("Assessment updated successfully! Track link synchronized.");
      loadData();
    } catch (err: any) {
      console.error("Failed to update assessment:", err);
      alert(err?.message || "Failed to update assessment.");
    }
  };

  const handleOpenQuestions = async (id: number) => {
    try {
      const res = await api<{ assessment: any }>(`/admin/tallentx/assessments/${id}`);
      setSelectedAssessment(res.assessment);
      setQuestionsModalOpen(true);
    } catch (e) {
      console.error("Failed to load assessment details:", e);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssessment) return;

    const options = [
      { optionText: newQuestion.optA, isCorrect: newQuestion.correctOptIndex === 0, sortOrder: 1 },
      { optionText: newQuestion.optB, isCorrect: newQuestion.correctOptIndex === 1, sortOrder: 2 },
      { optionText: newQuestion.optC, isCorrect: newQuestion.correctOptIndex === 2, sortOrder: 3 },
      { optionText: newQuestion.optD, isCorrect: newQuestion.correctOptIndex === 3, sortOrder: 4 },
    ].filter((o) => Boolean(o.optionText.trim()));

    try {
      await api(`/admin/tallentx/assessments/${selectedAssessment.id}/questions`, {
        method: "POST",
        body: JSON.stringify({
          questionText: newQuestion.questionText,
          marks: Number(newQuestion.marks) || 1,
          explanation: newQuestion.explanation,
          options,
        }),
      });

      // Reload assessment questions
      const res = await api<{ assessment: any }>(`/admin/tallentx/assessments/${selectedAssessment.id}`);
      setSelectedAssessment(res.assessment);
      setNewQuestion({
        questionText: "",
        marks: 1,
        explanation: "",
        optA: "",
        optB: "",
        optC: "",
        optD: "",
        correctOptIndex: 0,
      });
      showNotification("Question added to assessment!");
      loadData();
    } catch (e: any) {
      console.error("Failed to add question:", e);
      alert(e?.message || "Failed to add question.");
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!confirm("Are you sure you want to delete this question?")) return;
    try {
      await api(`/admin/tallentx/questions/${questionId}`, { method: "DELETE" });
      if (selectedAssessment) {
        const res = await api<{ assessment: any }>(`/admin/tallentx/assessments/${selectedAssessment.id}`);
        setSelectedAssessment(res.assessment);
      }
      showNotification("Question deleted.");
      loadData();
    } catch (e: any) {
      console.error("Failed to delete question:", e);
    }
  };

  const handleDeleteAssessment = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}" and all its questions? This will remove it from the student Learning Hub immediately.`)) return;
    try {
      await api(`/admin/tallentx/assessments/${id}`, { method: "DELETE" });
      showNotification(`"${title}" deleted successfully.`);
      loadData();
    } catch (e: any) {
      console.error("Failed to delete assessment:", e);
      alert(e?.message || "Failed to delete assessment.");
    }
  };

  // Helper to find subcategories for a given category
  const getSubcategoriesForCategory = (catId: number | string) => {
    const numId = Number(catId);
    if (!numId) return [];
    const cat = categories.find((c) => c.id === numId);
    return cat?.subcategories || [];
  };

  const moduleTabs = ["All", "General Skills", "Technical Skills", "Employability Skills"];

  const filteredAssessments = assessments.filter((ass) => {
    const catName = ass.category?.name || "";
    const matchesModule =
      selectedModule === "All" || catName.toLowerCase() === selectedModule.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      ass.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ass.skillCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ass.summary && ass.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (ass.subcategory?.name && ass.subcategory.name.toLowerCase().includes(searchQuery.toLowerCase()));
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
        title="Assessment & Quiz Management"
        description="Configure standardized tests across General, Technical, and Employability tracks. Edit questions, link assessments to specific skill tracks, and set passing thresholds."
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
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Create New Assessment
            </button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1">
          {moduleTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedModule(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedModule === tab
                  ? "bg-[#E11D2A] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search assessments, tracks, skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 rounded-xl border border-slate-200 bg-slate-50/50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#E11D2A] focus:bg-white"
          />
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-800 text-xs font-medium">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={loadData}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Grid of Assessments */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-[#E11D2A]" />
            <p className="mt-3 text-xs text-slate-500 font-medium">Loading assessments…</p>
          </div>
        ) : filteredAssessments.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-2xs">
            <Brain className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No assessments found for this filter.</p>
            <p className="text-xs text-slate-400 mt-1">Click &quot;Create New Assessment&quot; to build or link one.</p>
          </div>
        ) : (
          filteredAssessments.map((ass) => (
            <div
              key={ass.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Track Link Badge & Visibility */}
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  {ass.category?.name ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1">
                      <FolderIcon className="h-2.5 w-2.5" />
                      {ass.category.name}
                    </span>
                  ) : null}
                  {ass.subcategory?.name ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                      <Layers className="h-2.5 w-2.5" />
                      {ass.subcategory.name}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      ⚠️ Unlinked Track
                    </span>
                  )}
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 flex items-center gap-1 ml-auto">
                    <Clock className="h-3 w-3" />
                    {ass.durationMinutes} min
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {ass.isPrivateLink ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
                      <Lock className="h-2.5 w-2.5" />
                      Link-Only Test
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 inline-flex items-center gap-1">
                      <Globe className="h-2.5 w-2.5" />
                      Public in Hub
                    </span>
                  )}
                  {ass.shuffleQuestions !== false && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100 inline-flex items-center gap-1">
                      <Shuffle className="h-2.5 w-2.5" />
                      Shuffled
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 line-clamp-1">{ass.title}</h3>
                <p className="text-xs text-[#E11D2A] font-semibold mt-0.5">{ass.skillCategory}</p>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{ass.summary}</p>

                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Configured MCQs:</span>
                    <strong className="text-slate-800">{ass._count?.questions || 0} Questions</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Student Attempts:</span>
                    <strong className="text-slate-800">{ass._count?.attempts || 0}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Passing Threshold:</span>
                    <strong className="text-emerald-600">{ass.passingScore || 60}%</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Edit, MCQs, Share Link, Delete */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(ass)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                    title="Edit assessment and change track link"
                  >
                    <Edit className="h-3.5 w-3.5 text-blue-600" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenQuestions(ass.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    MCQs ({ass._count?.questions || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenShare(ass)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                    title="Get Google Drive-style shareable test link"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share Link
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAssessment(ass.id, ass.title)}
                  className="p-1.5 rounded-md hover:bg-rose-50 text-rose-600 cursor-pointer transition-colors"
                  title="Delete Assessment"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ─── Create Assessment Modal ─────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Create & Link New Assessment</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select the target track to link this assessment into student Learning Hub</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAssessment} className="mt-5 space-y-4">
              {/* Category & Track Selectors */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block">
                  🎯 Track Linking (Where it appears in Learning Hub)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Skill Category</label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => handleCreateCategoryChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white font-medium"
                    >
                      <option value="">-- Select Category --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Subcategory Track</label>
                    <select
                      value={formData.subcategoryId}
                      onChange={(e) => setFormData({ ...formData, subcategoryId: e.target.value })}
                      disabled={!formData.categoryId}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white font-medium disabled:opacity-50"
                    >
                      <option value="">-- Select Track --</option>
                      {getSubcategoriesForCategory(formData.categoryId).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assessment Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Web Development Assessment"
                    value={formData.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        title: val,
                        slug:
                          !prev.slug ||
                          prev.slug === prev.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")
                            ? val.toLowerCase().replace(/[^a-z0-9]+/g, "-")
                            : prev.slug,
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug</label>
                  <input
                    type="text"
                    placeholder="e.g. web-development-assessment"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e: any) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white"
                  >
                    <option value="BEGINNER">BEGINNER</option>
                    <option value="INTERMEDIATE">INTERMEDIATE</option>
                    <option value="ADVANCED">ADVANCED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pass Score (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={formData.passingScore}
                    onChange={(e) => setFormData({ ...formData, passingScore: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Badge Text</label>
                <input
                  type="text"
                  placeholder="e.g. Full Stack Certified, AI Fluency, SQL Specialist"
                  value={formData.badgeText}
                  onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Summary (Student Card Description)</label>
                <textarea
                  rows={2}
                  placeholder="What competencies does this test measure?"
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-[#E11D2A] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Covered Skills (comma separated)</label>
                <input
                  type="text"
                  placeholder="React 19, Next.js, REST APIs, State Management"
                  value={formData.coveredSkills}
                  onChange={(e) => setFormData({ ...formData, coveredSkills: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Training Video URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://www.youtube.com/embed/..."
                  value={formData.trainingVideoUrl}
                  onChange={(e) => setFormData({ ...formData, trainingVideoUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] text-[11px] font-mono"
                />
              </div>

              {/* Publish Access & Question Shuffle Settings */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#E11D2A]" />
                  Test Visibility & Shuffling
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label
                    className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 text-xs transition-all ${
                      !formData.isPrivateLink
                        ? "bg-white border-indigo-400 ring-1 ring-indigo-300"
                        : "bg-white/60 border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="createVisibility"
                      checked={!formData.isPrivateLink}
                      onChange={() => setFormData({ ...formData, isPrivateLink: false })}
                      className="mt-0.5 accent-indigo-600"
                    />
                    <div>
                      <strong className="block text-slate-900">Public in Learning Hub</strong>
                      <span className="text-[11px] text-slate-500">Visible to all students</span>
                    </div>
                  </label>
                  <label
                    className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 text-xs transition-all ${
                      formData.isPrivateLink
                        ? "bg-white border-amber-400 ring-1 ring-amber-300"
                        : "bg-white/60 border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="createVisibility"
                      checked={formData.isPrivateLink}
                      onChange={() => setFormData({ ...formData, isPrivateLink: true })}
                      className="mt-0.5 accent-amber-600"
                    />
                    <div>
                      <strong className="block text-slate-900">Private Share Link Only</strong>
                      <span className="text-[11px] text-slate-500">Hidden from Hub; open via invite link</span>
                    </div>
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={formData.shuffleQuestions}
                    onChange={(e) => setFormData({ ...formData, shuffleQuestions: e.target.checked })}
                    className="rounded accent-[#E11D2A]"
                  />
                  <span>Shuffle all questions automatically for every student</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save & Link Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Edit Assessment Modal (User Request: "give edit option also") ─── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Edit Assessment & Change Track Link</h3>
                <p className="text-xs text-slate-500 mt-0.5">Re-link this assessment to any Technical, Employability, or General Skills track</p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateAssessment} className="mt-5 space-y-4">
              {/* Category & Track Selectors */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block">
                  🎯 Track Link Settings
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={editFormData.categoryId}
                      onChange={(e) => handleEditCategoryChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white font-medium"
                    >
                      <option value="">-- Unlinked --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Subcategory Track</label>
                    <select
                      value={editFormData.subcategoryId}
                      onChange={(e) => setEditFormData({ ...editFormData, subcategoryId: e.target.value })}
                      disabled={!editFormData.categoryId}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white font-medium disabled:opacity-50"
                    >
                      <option value="">-- Select Track --</option>
                      {getSubcategoriesForCategory(editFormData.categoryId).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assessment Title</label>
                  <input
                    type="text"
                    required
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug</label>
                  <input
                    type="text"
                    required
                    value={editFormData.slug}
                    onChange={(e) => setEditFormData({ ...editFormData, slug: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={editFormData.durationMinutes}
                    onChange={(e) => setEditFormData({ ...editFormData, durationMinutes: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={editFormData.difficulty}
                    onChange={(e: any) => setEditFormData({ ...editFormData, difficulty: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white"
                  >
                    <option value="BEGINNER">BEGINNER</option>
                    <option value="INTERMEDIATE">INTERMEDIATE</option>
                    <option value="ADVANCED">ADVANCED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pass Score (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={editFormData.passingScore}
                    onChange={(e) => setEditFormData({ ...editFormData, passingScore: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Badge Text</label>
                <input
                  type="text"
                  placeholder="e.g. Full Stack Certified, AI Fluency, SQL Specialist"
                  value={editFormData.badgeText}
                  onChange={(e) => setEditFormData({ ...editFormData, badgeText: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Summary (Student Card Description)</label>
                <textarea
                  rows={2}
                  value={editFormData.summary}
                  onChange={(e) => setEditFormData({ ...editFormData, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-[#E11D2A] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Covered Skills (comma separated)</label>
                <input
                  type="text"
                  value={editFormData.coveredSkills}
                  onChange={(e) => setEditFormData({ ...editFormData, coveredSkills: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Training Video URL (Optional)</label>
                <input
                  type="text"
                  value={editFormData.trainingVideoUrl}
                  onChange={(e) => setEditFormData({ ...editFormData, trainingVideoUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#E11D2A] text-[11px] font-mono"
                />
              </div>

              {/* Publish Access & Question Shuffle Settings */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#E11D2A]" />
                  Test Visibility & Shuffling
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label
                    className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 text-xs transition-all ${
                      !editFormData.isPrivateLink
                        ? "bg-white border-indigo-400 ring-1 ring-indigo-300"
                        : "bg-white/60 border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="editVisibility"
                      checked={!editFormData.isPrivateLink}
                      onChange={() => setEditFormData({ ...editFormData, isPrivateLink: false })}
                      className="mt-0.5 accent-indigo-600"
                    />
                    <div>
                      <strong className="block text-slate-900">Public in Learning Hub</strong>
                      <span className="text-[11px] text-slate-500">Visible to all students</span>
                    </div>
                  </label>
                  <label
                    className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 text-xs transition-all ${
                      editFormData.isPrivateLink
                        ? "bg-white border-amber-400 ring-1 ring-amber-300"
                        : "bg-white/60 border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="editVisibility"
                      checked={editFormData.isPrivateLink}
                      onChange={() => setEditFormData({ ...editFormData, isPrivateLink: true })}
                      className="mt-0.5 accent-amber-600"
                    />
                    <div>
                      <strong className="block text-slate-900">Private Share Link Only</strong>
                      <span className="text-[11px] text-slate-500">Hidden from Hub; open via invite link</span>
                    </div>
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={editFormData.shuffleQuestions}
                    onChange={(e) => setEditFormData({ ...editFormData, shuffleQuestions: e.target.checked })}
                    className="rounded accent-[#E11D2A]"
                  />
                  <span>Shuffle all questions automatically for every student</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Manage Questions Modal ──────────────────────────────────── */}
      {questionsModalOpen && selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-3xl bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#E11D2A]">
                  {selectedAssessment.skillCategory}
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  Manage Questions: {selectedAssessment.title}
                </h3>
              </div>
              <button
                onClick={() => setQuestionsModalOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Existing Questions List */}
            <div className="mt-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Current Questions ({selectedAssessment.questions?.length || 0})
              </h4>

              {selectedAssessment.questions && selectedAssessment.questions.length > 0 ? (
                selectedAssessment.questions.map((q: any, idx: number) => (
                  <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900">
                        Q{idx + 1}. {q.questionText}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer shrink-0"
                        title="Delete Question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options?.map((opt: any) => (
                        <div
                          key={opt.id}
                          className={`p-2 rounded-xl border text-[11px] flex items-center gap-2 ${
                            opt.isCorrect
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold"
                              : "bg-white border-slate-200 text-slate-600"
                          }`}
                        >
                          {opt.isCorrect ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <span className="h-3.5 w-3.5 rounded-full border border-slate-300 shrink-0" />
                          )}
                          <span>{opt.optionText}</span>
                        </div>
                      ))}
                    </div>

                    {q.explanation && (
                      <p className="mt-2 text-[11px] text-slate-500 italic">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No questions added yet. Add one below.</p>
              )}
            </div>

            {/* Add New Question Form */}
            <form onSubmit={handleAddQuestion} className="mt-6 pt-5 border-t border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="h-3.5 w-3.5 text-[#E11D2A]" />
                Add New Question
              </h4>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Question Prompt</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Enter multiple-choice question scenario or technical problem..."
                  value={newQuestion.questionText}
                  onChange={(e) => setNewQuestion({ ...newQuestion, questionText: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Option A</label>
                  <input
                    type="text"
                    required
                    value={newQuestion.optA}
                    onChange={(e) => setNewQuestion({ ...newQuestion, optA: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Option B</label>
                  <input
                    type="text"
                    required
                    value={newQuestion.optB}
                    onChange={(e) => setNewQuestion({ ...newQuestion, optB: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Option C</label>
                  <input
                    type="text"
                    required
                    value={newQuestion.optC}
                    onChange={(e) => setNewQuestion({ ...newQuestion, optC: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Option D</label>
                  <input
                    type="text"
                    required
                    value={newQuestion.optD}
                    onChange={(e) => setNewQuestion({ ...newQuestion, optD: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Correct Option</label>
                  <select
                    value={newQuestion.correctOptIndex}
                    onChange={(e) => setNewQuestion({ ...newQuestion, correctOptIndex: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A] bg-white font-bold text-emerald-700"
                  >
                    <option value={0}>Option A is Correct</option>
                    <option value={1}>Option B is Correct</option>
                    <option value={2}>Option C is Correct</option>
                    <option value={3}>Option D is Correct</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Explanation</label>
                  <input
                    type="text"
                    placeholder="Why is this answer correct?"
                    value={newQuestion.explanation}
                    onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#E11D2A]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Add Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Google-Drive-Style Share Test Link Modal ─────────────────── */}
      {shareModalOpen && shareAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                  <Share2 className="h-3 w-3" />
                  Share Test Link
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  {shareAssessment.title}
                </h3>
              </div>
              <button
                onClick={() => setShareModalOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* General Access (Google Drive style) */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-700">
                  General Access (Who can see this test?)
                </label>
                <div className="space-y-2">
                  <label
                    className={`p-3.5 rounded-2xl border cursor-pointer flex items-start gap-3 text-xs transition-all ${
                      shareIsPrivate
                        ? "bg-amber-50/70 border-amber-400 ring-1 ring-amber-300"
                        : "bg-slate-50 border-slate-200 hover:bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shareVisibility"
                      checked={shareIsPrivate}
                      onChange={() => setShareIsPrivate(true)}
                      className="mt-0.5 accent-amber-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <Lock className="h-3.5 w-3.5 text-amber-600" />
                        Restricted / Link-Only Test (Selected Students)
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Hidden from the Learning Hub & Dashboard. Only students who receive your link can access it.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`p-3.5 rounded-2xl border cursor-pointer flex items-start gap-3 text-xs transition-all ${
                      !shareIsPrivate
                        ? "bg-indigo-50/70 border-indigo-400 ring-1 ring-indigo-300"
                        : "bg-slate-50 border-slate-200 hover:bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shareVisibility"
                      checked={!shareIsPrivate}
                      onChange={() => setShareIsPrivate(false)}
                      className="mt-0.5 accent-indigo-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <Globe className="h-3.5 w-3.5 text-indigo-600" />
                        Public (All Students in Learning Hub)
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Visible inside Learning Hub for every registered student, plus accessible via the link below.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Shuffle Questions Toggle */}
              <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200/80">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={shareShuffle}
                    onChange={(e) => setShareShuffle(e.target.checked)}
                    className="mt-0.5 accent-purple-600"
                  />
                  <div>
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Shuffle className="h-3.5 w-3.5 text-purple-600" />
                      Shuffle all questions for every student
                    </span>
                    <span className="text-[11px] text-slate-600 block mt-0.5">
                      Each student receives the MCQs in a different randomized sequence.
                    </span>
                  </div>
                </label>
              </div>

              {/* Optional Allowed Student Emails */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Allowed Student Emails (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Leave blank so anyone with the link can sign up & take the test, OR enter specific emails separated by commas..."
                  value={shareAllowedEmails}
                  onChange={(e) => setShareAllowedEmails(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-[#E11D2A] resize-none"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  If left empty, anyone who opens the link will be asked to Sign Up (or Sign In if they already have an account) to take the test.
                </p>
              </div>

              {/* Copyable Share Link Box */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Link2 className="h-3.5 w-3.5 text-[#E11D2A]" />
                    Shareable Test Invite Link
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSaveShareSettings(true)}
                    disabled={savingShare}
                    className="text-[11px] font-semibold text-slate-500 hover:text-[#E11D2A] cursor-pointer disabled:opacity-50"
                  >
                    Regenerate Link
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={getShareUrl(shareAssessment)}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-mono text-slate-700 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(shareAssessment)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B132B] hover:bg-[#152243] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
                  >
                    {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedLink ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShareModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveShareSettings(false)}
                  disabled={savingShare}
                  className="px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {savingShare ? "Saving..." : "Save Share Settings"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
