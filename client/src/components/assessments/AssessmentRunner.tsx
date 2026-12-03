"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import {
  Brain,
  Clock,
  Sparkles,
  Check,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  PlayCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  LayoutDashboard,
  HelpCircle,
  Lock,
  Shuffle,
} from "lucide-react";

interface AssessmentRunnerProps {
  slug?: string;
  inviteToken?: string;
}

export function AssessmentRunner({ slug, inviteToken }: AssessmentRunnerProps) {
  const router = useRouter();
  const { user, isLoading: authLoading, setActiveQuizTitle } = useAuth();

  // Mode: "overview" | "quiz" | "result"
  const [viewMode, setViewMode] = useState<"overview" | "quiz" | "result">("overview");

  // Assessment metadata
  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [previewQuestions, setPreviewQuestions] = useState<any[] | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Active Quiz State
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [totalQuizSeconds, setTotalQuizSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  // Result State
  const [quizResult, setQuizResult] = useState<any>(null);

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auth gate: test invite links prompt Sign Up first (with Sign In link below)
  useEffect(() => {
    if (!authLoading && !user) {
      if (inviteToken) {
        router.replace(`/signup?redirect=${encodeURIComponent(`/test/${inviteToken}`)}`);
      } else if (slug) {
        router.replace(`/login?redirect=${encodeURIComponent(`/assessments/${slug}`)}`);
      }
    }
  }, [user, authLoading, router, slug, inviteToken]);

  // Fetch assessment details once authenticated
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setAccessError(null);

    const endpoint = inviteToken
      ? `/assessments/invite/${encodeURIComponent(inviteToken)}`
      : `/assessments/${slug}`;

    api<{ assessment: any }>(endpoint, { skipCache: true })
      .then((res) => {
        setAssessment(res.assessment);
      })
      .catch((err) => {
        console.error("Failed to load assessment:", err);
        if (err instanceof ApiError) {
          setAccessError(err.message);
        } else {
          setAccessError("Could not load this assessment. Please verify your test link.");
        }
      })
      .finally(() => setLoading(false));
  }, [slug, inviteToken, user]);

  // Handle Final Submit
  const handleFinalSubmit = async (_isAutoSubmit = false) => {
    if (isSubmitting || !assessment) return;
    setIsSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const timeSpent = totalQuizSeconds - secondsRemaining;
    const formattedAnswers = questions.map((q) => ({
      questionId: q.id,
      selectedOptionId: userAnswers[q.id] || null,
    }));

    try {
      const res = await api<any>(`/assessments/${assessment.slug}/submit`, {
        method: "POST",
        body: JSON.stringify({
          answers: formattedAnswers,
          timeSpentSeconds: timeSpent,
          inviteToken: inviteToken || undefined,
        }),
      });

      setQuizResult(res);
      setViewMode("result");
    } catch (e) {
      console.error("Failed to submit assessment:", e);
      alert("Failed to submit answers. Please try again.");
    } finally {
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
    }
  };

  // Track active quiz state for logout warning & prevent accidental tab close
  useEffect(() => {
    if (viewMode === "quiz" && assessment?.title) {
      setActiveQuizTitle(assessment.title);
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = "You are currently attending a test. Are you sure you want to leave?";
        return e.returnValue;
      };
      window.addEventListener("beforeunload", handleBeforeUnload);
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        setActiveQuizTitle(null);
      };
    } else {
      setActiveQuizTitle(null);
    }
  }, [viewMode, assessment?.title, setActiveQuizTitle]);

  // Countdown Timer
  useEffect(() => {
    if (viewMode === "quiz" && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleFinalSubmit(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [viewMode]);

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-slate-600">Checking authentication…</p>
      </div>
    );
  }

  // Load preview questions
  const handleOpenPreview = async () => {
    if (!assessment) return;
    if (!previewQuestions) {
      try {
        const query = inviteToken ? `?invite=${encodeURIComponent(inviteToken)}` : "";
        const res = await api<{ assessment: any }>(
          `/assessments/${assessment.slug}/preview${query}`,
          { skipCache: true }
        );
        setPreviewQuestions(res.assessment.questions || []);
      } catch (e) {
        console.error("Failed to load preview questions:", e);
      }
    }
    setShowPreviewModal(true);
  };

  // Start Assessment (always fetches freshly shuffled questions from server)
  const handleStartQuiz = async () => {
    if (!user) {
      if (inviteToken) {
        router.push(`/signup?redirect=${encodeURIComponent(`/test/${inviteToken}`)}`);
      } else {
        router.push(`/login?redirect=${encodeURIComponent(`/assessments/${slug}`)}`);
      }
      return;
    }

    if (!assessment) return;

    try {
      setLoading(true);
      const query = inviteToken ? `?invite=${encodeURIComponent(inviteToken)}` : "";
      const res = await api<{ assessment: any }>(
        `/assessments/${assessment.slug}/start${query}`,
        { skipCache: true }
      );
      const qList = res.assessment.questions || [];
      if (qList.length === 0) {
        alert("No questions have been added to this assessment yet.");
        setLoading(false);
        return;
      }

      setQuestions(qList);
      setCurrentQuestionIndex(0);
      setUserAnswers({});

      const totalSec = (res.assessment.durationMinutes || 12) * 60;
      setSecondsRemaining(totalSec);
      setTotalQuizSeconds(totalSec);
      setViewMode("quiz");
    } catch (e: any) {
      console.error("Failed to start assessment:", e);
      alert(e?.message || "Failed to start assessment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId: number, optionId: number) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading && !assessment) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
        <p className="mt-4 text-xs font-semibold text-slate-600">Loading assessment...</p>
      </div>
    );
  }

  if (accessError || !assessment) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
          <div className="h-12 w-12 rounded-full bg-rose-50 text-[#E11D2A] flex items-center justify-center mx-auto mb-4">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Assessment Access Unavailable</h2>
          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            {accessError || "This assessment link is invalid, expired, or restricted."}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="px-5 py-2.5 rounded-full bg-[#0B132B] hover:bg-[#152243] text-white text-xs font-bold transition-colors"
            >
              Go to Student Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const coveredSkills = Array.isArray(assessment?.coveredSkills)
    ? assessment.coveredSkills
    : ["Problem Solving", "Core Fundamentals", "Applied Concepts"];

  // ═════════════════════════════════════════════════════════════════════════
  // 1. OVERVIEW VIEW
  // ═════════════════════════════════════════════════════════════════════════
  if (viewMode === "overview") {
    return (
      <div className="min-h-screen bg-slate-50/60 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
            <Link href={assessment.isPrivateLink ? "/dashboard" : "/learning-hub"} className="hover:text-[#E11D2A] font-medium">
              {assessment.isPrivateLink ? "Student Portal" : "Learning Hub"}
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-800">{assessment.title}</span>
          </div>

          {/* Page Top Heading */}
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-8">
            {assessment.title}
          </h1>

          {/* Main Assessment Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
              <div className="flex-1">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2.5 mb-6">
                  {assessment.isPrivateLink && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                      <Lock className="h-3.5 w-3.5" />
                      Invite-Only Test
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-pink-700 text-xs font-semibold">
                    <Brain className="h-3.5 w-3.5" />
                    {assessment.skillCategory || "Cognitive ability"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    {assessment.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {assessment.difficulty || "INTERMEDIATE"}
                  </span>
                  {assessment.shuffleQuestions !== false && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      <Shuffle className="h-3 w-3" />
                      Shuffled Questions
                    </span>
                  )}
                  {assessment.badgeText && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold">
                      <Sparkles className="h-3 w-3" />
                      {assessment.badgeText}
                    </span>
                  )}
                </div>

                {/* Summary Section */}
                <div className="mt-6">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Summary of the {assessment.title} test
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
                    {assessment.summary}
                  </p>
                </div>

                {/* Covered Skills Checklist */}
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Covered skills</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 font-medium">
                    {coveredSkills.map((skill: string, index: number) => (
                      <div key={index} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5]" />
                        <span>{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 pt-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white font-bold text-sm shadow-md shadow-red-600/25 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Start Assessment
                </button>
                {!assessment.isPrivateLink && (
                  <button
                    type="button"
                    onClick={handleOpenPreview}
                    className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border-2 border-[#0B132B] bg-white hover:bg-[#0B132B] hover:text-white text-[#0B132B] font-bold text-sm active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Preview questions
                  </button>
                )}
              </div>
            </div>

            {/* Assessment Meta Footer */}
            <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <span>Passing threshold: <strong className="text-slate-800">{assessment.passingScore}%</strong></span>
                <span>•</span>
                <span>Questions: <strong className="text-slate-800">{assessment._count?.questions || 0} MCQs</strong></span>
                <span>•</span>
                <span>Format: <strong className="text-slate-800">Timed Online Assessment (Shuffled)</strong></span>
              </div>
              {assessment.attempts && assessment.attempts.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Your latest attempt:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                      assessment.attempts[0].isPassed
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {assessment.attempts[0].percentage}% ({assessment.attempts[0].isPassed ? "Passed" : "Retake recommended"})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Pre-Assessment Training Video Section */}
          {assessment.trainingVideoUrl && (
            <div className="mt-10 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
              <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-indigo-600" />
                Pre-Assessment Training Masterclass
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Watch this preparation video before attempting the assessment.
              </p>
              <div className="aspect-video w-full max-w-3xl rounded-2xl overflow-hidden bg-black shadow-md">
                <iframe
                  src={assessment.trainingVideoUrl}
                  title={`${assessment.title} Video Preparation`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>

        {/* Preview Questions Modal */}
        {showPreviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#E11D2A] uppercase">Question Format Preview</span>
                  <h4 className="text-lg font-bold text-slate-900 mt-0.5">{assessment.title} Preview</h4>
                </div>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer font-bold text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
                {previewQuestions && previewQuestions.length > 0 ? (
                  previewQuestions.map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-xs font-bold text-slate-900">
                        Question {idx + 1}: {q.questionText}
                      </p>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt: any) => (
                          <div
                            key={opt.id}
                            className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                          >
                            {opt.optionText}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 text-center py-6">No preview questions available.</p>
                )}
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Correct answers are evaluated after full test submission</span>
                <button
                  onClick={() => {
                    setShowPreviewModal(false);
                    handleStartQuiz();
                  }}
                  className="px-5 py-2 rounded-full bg-[#E11D2A] text-white text-xs font-bold hover:bg-[#C91824] cursor-pointer"
                >
                  Start Assessment Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ═════════════════════════════════════════════════════════════════════════
  // 2. ACTIVE QUIZ RUNNER VIEW
  // ═════════════════════════════════════════════════════════════════════════
  if (viewMode === "quiz") {
    const currentQuestion = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === questions.length - 1;
    const answeredCount = Object.keys(userAnswers).length;
    const isTimerCritical = secondsRemaining <= 60;

    return (
      <div className="min-h-screen bg-slate-100/70 pb-20">
        <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-8 py-3.5 shadow-md">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block">
                Timed Assessment
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white truncate max-w-xs sm:max-w-md">
                {assessment.title}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-mono font-bold transition-all ${
                  isTimerCritical
                    ? "bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse"
                    : "bg-slate-800 border-slate-700 text-white"
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatTimer(secondsRemaining)}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowConfirmSubmit(true)}
                disabled={isSubmitting}
                className="px-4 py-1.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                {isSubmitting ? "Submitting..." : "Submit Test"}
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col justify-between min-h-[460px]">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Question {currentQuestionIndex + 1} of {questions.length}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-[#E11D2A] border border-red-200">
                    {currentQuestion?.marks || 1} Mark
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    {currentQuestion?.questionText}
                  </h3>
                </div>

                <div className="mt-6 space-y-3">
                  {currentQuestion?.options?.map((option: any, idx: number) => {
                    const isSelected = userAnswers[currentQuestion.id] === option.id;
                    const letter = String.fromCharCode(65 + idx);

                    return (
                      <div
                        key={option.id}
                        onClick={() => handleSelectOption(currentQuestion.id, option.id)}
                        className={`group cursor-pointer rounded-2xl border p-4 flex items-center gap-3.5 transition-all ${
                          isSelected
                            ? "bg-red-50/80 border-[#E11D2A] text-[#0B132B] shadow-xs"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800"
                        }`}
                      >
                        <div
                          className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isSelected
                              ? "bg-[#E11D2A] text-white"
                              : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                          }`}
                        >
                          {letter}
                        </div>
                        <span className="text-xs sm:text-sm font-medium leading-relaxed flex-1">
                          {option.optionText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                {isLastQuestion ? (
                  <button
                    type="button"
                    onClick={() => setShowConfirmSubmit(true)}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-md shadow-red-600/20 cursor-pointer transition-colors"
                  >
                    Review & Submit
                    <Check className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCurrentQuestionIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0B132B] hover:bg-[#152243] text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    Next Question
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs h-fit">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                Question Navigator
              </h4>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = userAnswers[q.id] !== undefined;
                  const isCurrent = currentQuestionIndex === idx;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`h-9 w-9 rounded-xl font-bold text-xs flex items-center justify-center transition-all cursor-pointer ${
                        isCurrent
                          ? "ring-2 ring-[#E11D2A] bg-[#E11D2A] text-white shadow-xs"
                          : isAnswered
                          ? "bg-red-50 text-[#E11D2A] border border-red-200 hover:bg-red-100"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-md bg-[#E11D2A]" />
                  <span>Current Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-md bg-red-50 border border-red-200" />
                  <span>Answered ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-md bg-slate-100 border border-slate-200" />
                  <span>Unanswered ({questions.length - answeredCount})</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl p-6 text-center border border-slate-200">
              <div className="h-12 w-12 rounded-full bg-red-50 text-[#E11D2A] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Ready to Submit?</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                You have answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
                {questions.length - answeredCount > 0 && (
                  <span className="block text-amber-600 font-semibold mt-1">
                    Warning: You still have {questions.length - answeredCount} unanswered questions!
                  </span>
                )}
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmSubmit(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Continue Test
                </button>
                <button
                  type="button"
                  onClick={() => handleFinalSubmit(false)}
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-md shadow-red-600/20 cursor-pointer"
                >
                  {isSubmitting ? "Scoring..." : "Yes, Submit Answers"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ═════════════════════════════════════════════════════════════════════════
  // 3. RESULT VIEW
  // ═════════════════════════════════════════════════════════════════════════
  if (viewMode === "result" && quizResult) {
    const { attempt, review } = quizResult;
    const isPassed = attempt?.isPassed;

    return (
      <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div
            className={`rounded-3xl border p-8 shadow-sm text-center ${
              isPassed
                ? "bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-900 text-white border-emerald-500/30"
                : "bg-gradient-to-b from-rose-950 via-slate-900 to-slate-900 text-white border-rose-500/30"
            }`}
          >
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 ${
                isPassed ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30" : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
              }`}
            >
              {isPassed ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              {isPassed ? "Assessment Passed" : "Needs Further Practice"}
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {attempt.assessmentTitle || assessment.title} Results
            </h2>

            <div className="my-6 inline-flex flex-col items-center justify-center p-6 rounded-full bg-white/10 backdrop-blur-md border border-white/15 h-36 w-36">
              <span className="text-4xl font-extrabold text-white">{attempt.percentage}%</span>
              <span className="text-xs text-slate-300 font-medium mt-1">Score: {attempt.score} / {attempt.totalMarks}</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
              {isPassed
                ? "Congratulations! You have passed this assessment."
                : "Review the question breakdown below to strengthen your concepts."}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleStartQuiz}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E11D2A] text-white hover:bg-[#C91824] text-xs font-bold shadow-md shadow-red-600/30 cursor-pointer transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Assessment
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-sm cursor-pointer transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Student Dashboard
              </Link>
            </div>
          </div>

          <div className="mt-12">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Answer Breakdown & Explanations</h3>
            <p className="text-xs text-slate-500 mb-6">
              Compare your selected response with the correct answer.
            </p>

            <div className="space-y-6">
              {review?.map((item: any, idx: number) => {
                const isCorrect = item.isCorrect;

                return (
                  <div
                    key={item.questionId}
                    className={`bg-white rounded-2xl border p-6 shadow-xs ${
                      isCorrect ? "border-emerald-200" : "border-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Question {idx + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          isCorrect
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {isCorrect ? `+${item.marks} Mark (Correct)` : `0 Marks (Incorrect)`}
                      </span>
                    </div>

                    <h4 className="mt-4 text-sm sm:text-base font-bold text-slate-900">
                      {item.questionText}
                    </h4>

                    <div className="mt-4 space-y-2">
                      {item.options?.map((opt: any, optIdx: number) => {
                        const isSelected = item.selectedOptionId === opt.id;
                        const isCorrectOption = item.correctOptionId === opt.id;
                        const letter = String.fromCharCode(65 + optIdx);

                        let optClasses = "bg-slate-50 border-slate-200 text-slate-700";
                        if (isCorrectOption) {
                          optClasses = "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold";
                        } else if (isSelected && !isCorrect) {
                          optClasses = "bg-rose-50 border-rose-400 text-rose-950";
                        }

                        return (
                          <div
                            key={opt.id}
                            className={`p-3 rounded-xl border text-xs flex items-center justify-between ${optClasses}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="font-bold text-xs">{letter})</span>
                              <span>{opt.optionText}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {isSelected && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                                  Your Choice
                                </span>
                              )}
                              {isCorrectOption && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                                  Correct Answer
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {item.explanation && (
                      <div className="mt-4 p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 leading-relaxed">
                        <strong className="block text-indigo-900 mb-1 flex items-center gap-1.5">
                          <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
                          Logical Explanation:
                        </strong>
                        {item.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
