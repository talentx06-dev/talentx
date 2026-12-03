import { randomBytes } from "node:crypto";
import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";
import { invalidateUserCache } from "../../http/auth";
import { invalidateUserProfileCache } from "../auth/auth.service";
import { invalidateStudentDashboardCache } from "./tallentx.student.service";

const generateShareToken = () => randomBytes(8).toString("hex");

let adminStatsCache: { data: any; timestamp: number } | null = null;
const ADMIN_STATS_TTL_MS = 15_000;

export function invalidateAdminStatsCache() {
  adminStatsCache = null;
}

export async function getAdminDashboardStats() {
  if (adminStatsCache && Date.now() - adminStatsCache.timestamp < ADMIN_STATS_TTL_MS) {
    return adminStatsCache.data;
  }

  const [
    totalStudents,
    totalCategories,
    totalSubcategories,
    totalVideos,
    totalMaterials,
    totalTemplates,
    totalAssessments,
    totalAttempts,
    passedAttempts,
    recentStudents,
    recentAttempts,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.learningCategory.count(),
    prisma.learningSubcategory.count(),
    prisma.trainingVideo.count(),
    prisma.learningMaterial.count(),
    prisma.resumeTemplate.count(),
    prisma.assessment.count(),
    prisma.quizAttempt.count(),
    prisma.quizAttempt.count({ where: { isPassed: true } }),
    prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        fullName: true,
        email: true,
        mobile: true,
        isActive: true,
        createdAt: true,
        studentProfile: true,
      },
    }),
    prisma.quizAttempt.findMany({
      orderBy: { completedAt: "desc" },
      take: 6,
      include: {
        user: { select: { fullName: true, email: true } },
        assessment: { select: { title: true, skillCategory: true } },
      },
    }),
  ]);

  const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

  const result = {
    stats: {
      totalStudents,
      totalCategories,
      totalSubcategories,
      totalVideos,
      totalMaterials,
      totalTemplates,
      totalAssessments,
      totalAttempts,
      passRate,
    },
    recentStudents,
    recentAttempts,
  };

  adminStatsCache = { data: result, timestamp: Date.now() };
  return result;
}

export async function listStudents(query: { search?: string; page?: number; limit?: number }) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.max(1, Math.min(50, query.limit || 10));
  const skip = (page - 1) * limit;

  const where = {
    role: "STUDENT" as const,
    ...(query.search
      ? {
          OR: [
            { fullName: { contains: query.search, mode: "insensitive" as const } },
            { email: { contains: query.search, mode: "insensitive" as const } },
            { mobile: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        mobile: true,
        isActive: true,
        createdAt: true,
        studentProfile: true,
        _count: { select: { quizAttempts: true } },
        quizAttempts: {
          orderBy: { completedAt: "desc" },
          take: 2,
          select: {
            id: true,
            percentage: true,
            isPassed: true,
            assessment: { select: { title: true } },
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
    },
  };
}

export async function getStudentById(id: number) {
  const student = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      mobile: true,
      role: true,
      isActive: true,
      createdAt: true,
      studentProfile: true,
      quizAttempts: {
        orderBy: { completedAt: "desc" },
        include: {
          assessment: { select: { title: true, skillCategory: true } },
        },
      },
    },
  });

  if (!student) throw new HttpError(404, "Student not found");
  return student;
}

export async function updateStudentStatus(id: number, isActive: boolean) {
  const updated = await prisma.user.update({
    where: { id },
    data: { isActive },
    select: {
      id: true,
      fullName: true,
      email: true,
      mobile: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Immediately clear server-side auth & dashboard caches so status changes take effect right away
  invalidateUserCache(id);
  invalidateUserProfileCache(id);
  invalidateStudentDashboardCache(id);
  invalidateAdminStatsCache();

  return updated;
}

// ─── Videos ──────────────────────────────────────────────────

export async function listVideos(moduleType?: string) {
  return await prisma.trainingVideo.findMany({
    where: moduleType ? { moduleType: moduleType as any } : {},
    include: {
      category: { select: { name: true } },
      subcategory: { select: { name: true } },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function createVideo(data: {
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: string;
  moduleType: "RESUME_BUILDER" | "GENERAL_SKILLS" | "TECHNICAL_SKILLS" | "EMPLOYABILITY_SKILLS";
  categoryId?: number;
  subcategoryId?: number;
  courseId?: number;
  sortOrder?: number;
}) {
  const created = await prisma.trainingVideo.create({ data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function updateVideo(id: number, data: any) {
  const updated = await prisma.trainingVideo.update({ where: { id }, data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return updated;
}

export async function deleteVideo(id: number) {
  const deleted = await prisma.trainingVideo.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

// ─── Resume Templates ────────────────────────────────────────

export async function listResumeTemplates() {
  return await prisma.resumeTemplate.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createResumeTemplate(data: {
  title: string;
  description?: string;
  category: string;
  targetRole: string;
  fileUrl: string;
  previewImageUrl?: string;
}) {
  const created = await prisma.resumeTemplate.create({ data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function updateResumeTemplate(id: number, data: any) {
  const updated = await prisma.resumeTemplate.update({ where: { id }, data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return updated;
}

export async function deleteResumeTemplate(id: number) {
  const deleted = await prisma.resumeTemplate.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

// ─── Learning Materials ──────────────────────────────────────

export async function listMaterials(moduleType?: string) {
  return await prisma.learningMaterial.findMany({
    where: moduleType ? { moduleType: moduleType as any } : {},
    include: {
      category: { select: { name: true } },
      subcategory: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createMaterial(data: {
  title: string;
  description?: string;
  fileUrl: string;
  fileType?: string;
  fileSize?: string;
  moduleType: "RESUME_BUILDER" | "GENERAL_SKILLS" | "TECHNICAL_SKILLS" | "EMPLOYABILITY_SKILLS";
  categoryId?: number;
  subcategoryId?: number;
  courseId?: number;
}) {
  const created = await prisma.learningMaterial.create({ data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function deleteMaterial(id: number) {
  const deleted = await prisma.learningMaterial.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

// ─── Categories & Subcategories ──────────────────────────────

export async function listAllCategories() {
  return await prisma.learningCategory.findMany({
    include: {
      subcategories: true,
      _count: { select: { videos: true, materials: true, assessments: true } },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function createCategory(data: {
  name: string;
  slug: string;
  description?: string;
  moduleType: "RESUME_BUILDER" | "GENERAL_SKILLS" | "TECHNICAL_SKILLS" | "EMPLOYABILITY_SKILLS";
  icon?: string;
  sortOrder?: number;
}) {
  const created = await prisma.learningCategory.create({ data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function createSubcategory(data: {
  categoryId: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder?: number;
}) {
  const created = await prisma.learningSubcategory.create({ data });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function deleteCategory(id: number) {
  // Cascading cleanup of linked content under this category
  await Promise.all([
    prisma.learningMaterial.deleteMany({ where: { categoryId: id } }),
    prisma.trainingVideo.deleteMany({ where: { categoryId: id } }),
    prisma.assessment.deleteMany({ where: { categoryId: id } }),
    prisma.course.deleteMany({ where: { categoryId: id } }),
    prisma.learningSubcategory.deleteMany({ where: { categoryId: id } }),
  ]);
  const deleted = await prisma.learningCategory.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

export async function deleteSubcategory(id: number) {
  await Promise.all([
    prisma.learningMaterial.deleteMany({ where: { subcategoryId: id } }),
    prisma.trainingVideo.deleteMany({ where: { subcategoryId: id } }),
    prisma.assessment.deleteMany({ where: { subcategoryId: id } }),
    prisma.course.deleteMany({ where: { subcategoryId: id } }),
  ]);
  const deleted = await prisma.learningSubcategory.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

// ─── Assessments & Questions ──────────────────────────────────

export async function listAssessments() {
  const assessments = await prisma.assessment.findMany({
    include: {
      category: { select: { name: true } },
      subcategory: { select: { name: true } },
      _count: { select: { questions: true, attempts: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Backfill shareToken for any existing assessments created prior to link-sharing support
  const missing = assessments.filter((a) => !a.shareToken);
  if (missing.length > 0) {
    await Promise.all(
      missing.map(async (a) => {
        const token = generateShareToken();
        a.shareToken = token;
        await prisma.assessment.update({
          where: { id: a.id },
          data: { shareToken: token },
        });
      })
    );
  }

  return assessments;
}

export async function getAssessmentWithQuestions(id: number) {
  const assessment = await prisma.assessment.findUnique({
    where: { id },
    include: {
      category: true,
      subcategory: true,
      questions: {
        orderBy: { sortOrder: "asc" },
        include: {
          options: { orderBy: { sortOrder: "asc" } },
        },
      },
      _count: { select: { attempts: true } },
    },
  });

  if (!assessment) throw new HttpError(404, "Assessment not found");
  return assessment;
}

export async function createAssessment(data: {
  title: string;
  slug?: string;
  categoryId?: number;
  subcategoryId?: number;
  skillCategory?: string;
  summary?: string;
  coveredSkills?: string[];
  durationMinutes?: number;
  difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  language?: string;
  badgeText?: string;
  trainingVideoUrl?: string;
  passingScore?: number;
  isPrivateLink?: boolean;
  shuffleQuestions?: boolean;
  allowedEmails?: string;
}) {
  const baseSlug =
    data.slug && data.slug.trim()
      ? data.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")
      : data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  // Ensure slug uniqueness
  let slug = baseSlug;
  const existing = await prisma.assessment.findUnique({ where: { slug } });
  if (existing) {
    slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  const summary =
    data.summary && data.summary.trim()
      ? data.summary.trim()
      : `Comprehensive standardized assessment measuring competency, core fundamentals, and practical logic in ${data.title}.`;

  const coveredSkills =
    data.coveredSkills && data.coveredSkills.length > 0
      ? data.coveredSkills
      : ["Problem Solving", "Core Fundamentals", "Applied Concepts"];

  const created = await prisma.assessment.create({
    data: {
      title: data.title,
      slug,
      categoryId: data.categoryId,
      subcategoryId: data.subcategoryId,
      skillCategory: data.skillCategory || "Technical Engineering",
      summary,
      coveredSkills: coveredSkills as any,
      durationMinutes: data.durationMinutes || 15,
      difficulty: data.difficulty || "INTERMEDIATE",
      language: data.language || "English +6",
      badgeText: data.badgeText || "Skill Certified",
      trainingVideoUrl: data.trainingVideoUrl,
      passingScore: data.passingScore || 65,
      isPrivateLink: Boolean(data.isPrivateLink),
      shareToken: generateShareToken(),
      shuffleQuestions: data.shuffleQuestions ?? true,
      allowedEmails: data.allowedEmails?.trim() || null,
    },
  });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function updateAssessment(id: number, data: any) {
  const { regenerateShareToken, ...rest } = data || {};
  const existing = await prisma.assessment.findUnique({ where: { id }, select: { shareToken: true } });

  const updatePayload: any = {
    ...rest,
    coveredSkills: rest.coveredSkills ? (rest.coveredSkills as any) : undefined,
  };

  if (typeof rest.allowedEmails === "string") {
    updatePayload.allowedEmails = rest.allowedEmails.trim() || null;
  }

  if (regenerateShareToken || !existing?.shareToken) {
    updatePayload.shareToken = generateShareToken();
  }

  const updated = await prisma.assessment.update({
    where: { id },
    data: updatePayload,
  });
  invalidateStudentDashboardCache();
  return updated;
}

export async function deleteAssessment(id: number) {
  // Cascading cleanup of attempts, question options, and questions
  await prisma.quizAttempt.deleteMany({ where: { assessmentId: id } });
  const questions = await prisma.question.findMany({ where: { assessmentId: id }, select: { id: true } });
  const questionIds = questions.map((q) => q.id);
  if (questionIds.length > 0) {
    await prisma.questionOption.deleteMany({ where: { questionId: { in: questionIds } } });
    await prisma.question.deleteMany({ where: { id: { in: questionIds } } });
  }
  const deleted = await prisma.assessment.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

export async function addQuestion(assessmentId: number, data: {
  questionText: string;
  marks?: number;
  explanation?: string;
  sortOrder?: number;
  options: { optionText: string; isCorrect: boolean; sortOrder?: number }[];
}) {
  const created = await prisma.question.create({
    data: {
      assessmentId,
      questionText: data.questionText,
      marks: data.marks || 1,
      explanation: data.explanation,
      sortOrder: data.sortOrder || 0,
      options: {
        create: data.options.map((opt, idx) => ({
          optionText: opt.optionText,
          isCorrect: opt.isCorrect,
          sortOrder: opt.sortOrder ?? idx + 1,
        })),
      },
    },
    include: { options: true },
  });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return created;
}

export async function deleteQuestion(id: number) {
  const deleted = await prisma.question.delete({ where: { id } });
  invalidateStudentDashboardCache();
  invalidateAdminStatsCache();
  return deleted;
}

// ─── Quiz Results / Attempts ──────────────────────────────────

export async function listAllAttempts() {
  return await prisma.quizAttempt.findMany({
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      assessment: { select: { id: true, title: true, skillCategory: true } },
    },
    orderBy: { completedAt: "desc" },
    take: 100,
  });
}

// ─── Job Opportunities ────────────────────────────────────────

export async function listJobOpportunities(query?: { search?: string; status?: string; activeOnly?: boolean }) {
  if (!(prisma as any).jobOpportunity) {
    console.warn("prisma.jobOpportunity is not defined on current client instance");
    return [];
  }

  const where: any = {};
  if (query?.activeOnly) {
    where.isActive = true;
  }
  if (query?.status && query.status !== "ALL") {
    where.status = query.status;
  }
  if (query?.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { company: { contains: query.search, mode: "insensitive" } },
      { location: { contains: query.search, mode: "insensitive" } },
      { eligibility: { contains: query.search, mode: "insensitive" } },
    ];
  }

  return await (prisma as any).jobOpportunity.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function createJobOpportunity(data: {
  title: string;
  company: string;
  companyLogo?: string;
  package: string;
  location: string;
  eligibility: string;
  driveDate: string;
  status?: string;
  evaluatedSkills: string[];
  description?: string;
  applyUrl?: string;
  assessmentSlug?: string;
  isActive?: boolean;
}) {
  if (!(prisma as any).jobOpportunity) {
    throw new Error("JobOpportunity model is not ready. Please restart server.");
  }

  return await (prisma as any).jobOpportunity.create({
    data: {
      title: data.title,
      company: data.company,
      companyLogo: data.companyLogo,
      package: data.package,
      location: data.location,
      eligibility: data.eligibility,
      driveDate: data.driveDate,
      status: data.status || "Upcoming Campus Drive",
      evaluatedSkills: data.evaluatedSkills as any,
      description: data.description,
      applyUrl: data.applyUrl,
      assessmentSlug: data.assessmentSlug || "critical-thinking",
      isActive: data.isActive ?? true,
    },
  });
}

export async function updateJobOpportunity(
  id: number,
  data: Partial<{
    title: string;
    company: string;
    companyLogo?: string;
    package: string;
    location: string;
    eligibility: string;
    driveDate: string;
    status?: string;
    evaluatedSkills: string[];
    description?: string;
    applyUrl?: string;
    assessmentSlug?: string;
    isActive?: boolean;
  }>,
) {
  if (!(prisma as any).jobOpportunity) {
    throw new Error("JobOpportunity model is not ready. Please restart server.");
  }

  return await (prisma as any).jobOpportunity.update({
    where: { id },
    data: {
      ...data,
      evaluatedSkills: data.evaluatedSkills ? (data.evaluatedSkills as any) : undefined,
    },
  });
}

export async function deleteJobOpportunity(id: number) {
  if (!(prisma as any).jobOpportunity) {
    throw new Error("JobOpportunity model is not ready. Please restart server.");
  }

  return await (prisma as any).jobOpportunity.delete({ where: { id } });
}

// ─── Placement Tracking Applications ──────────────────────────

export async function listPlacementApplications(query?: {
  search?: string;
  status?: string;
  studentEmail?: string;
  userId?: number;
}) {
  if (!(prisma as any).placementApplication) {
    return [];
  }

  const where: any = {};
  if (query?.userId) {
    const user = await prisma.user.findUnique({
      where: { id: query.userId },
      select: { email: true },
    });
    where.OR = [
      { userId: query.userId },
      ...(user?.email ? [{ studentEmail: user.email }] : []),
    ];
  } else if (query?.studentEmail) {
    where.studentEmail = query.studentEmail;
  }

  if (query?.status && query.status !== "ALL") {
    where.status = query.status;
  }
  if (query?.search) {
    where.AND = [
      ...(where.AND || []),
      {
        OR: [
          { company: { contains: query.search, mode: "insensitive" } },
          { role: { contains: query.search, mode: "insensitive" } },
          { studentName: { contains: query.search, mode: "insensitive" } },
          { round: { contains: query.search, mode: "insensitive" } },
        ],
      },
    ];
  }

  return await (prisma as any).placementApplication.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function applyForJob(jobId: number, userId: number) {
  const [job, user] = await Promise.all([
    prisma.jobOpportunity.findUnique({ where: { id: jobId } }),
    prisma.user.findUnique({ where: { id: userId } }),
  ]);
  if (!job) {
    throw new Error("Job opportunity not found");
  }
  if (!user) {
    throw new Error("User not found");
  }

  // Check if student already applied for this job
  const existing = await (prisma as any).placementApplication.findFirst({
    where: {
      OR: [
        { userId: user.id, company: job.company, role: job.title },
        { studentEmail: user.email, company: job.company, role: job.title },
      ],
    },
  });

  if (existing) {
    return existing;
  }

  const nowStr = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return await (prisma as any).placementApplication.create({
    data: {
      userId: user.id,
      studentName: user.fullName || "Student",
      studentEmail: user.email,
      company: job.company,
      role: job.title,
      package: job.package,
      appliedDate: nowStr,
      status: "Pending",
      round: "Application Submitted to TPO",
      feedback:
        "Application submitted via student portal. Verification and resume shortlisting underway by TPO.",
    },
  });
}

export async function updatePlacementApplication(
  id: number,
  data: Partial<{
    status: string;
    round: string;
    feedback: string;
    package: string;
    company: string;
    role: string;
  }>,
) {
  if (!(prisma as any).placementApplication) {
    throw new Error("PlacementApplication model not ready");
  }

  return await (prisma as any).placementApplication.update({
    where: { id },
    data,
  });
}

export async function createPlacementApplication(data: {
  company: string;
  role: string;
  package: string;
  appliedDate: string;
  status: string;
  round: string;
  feedback?: string;
  studentName?: string;
  studentEmail?: string;
}) {
  if (!(prisma as any).placementApplication) {
    throw new Error("PlacementApplication model not ready");
  }

  return await (prisma as any).placementApplication.create({
    data,
  });
}

export async function deletePlacementApplication(id: number) {
  if (!(prisma as any).placementApplication) {
    throw new Error("PlacementApplication model not ready");
  }

  return await (prisma as any).placementApplication.delete({
    where: { id },
  });
}
