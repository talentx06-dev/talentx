import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";

const studentDashboardCache = new Map<number, { data: any; timestamp: number }>();
const DASHBOARD_CACHE_TTL_MS = 20_000;

export function invalidateStudentDashboardCache(userId?: number) {
  if (userId) studentDashboardCache.delete(userId);
  else studentDashboardCache.clear();
}

export async function getStudentDashboard(userId: number) {
  const cached = studentDashboardCache.get(userId);
  if (cached && Date.now() - cached.timestamp < DASHBOARD_CACHE_TTL_MS) {
    return cached.data;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      mobile: true,
      role: true,
      createdAt: true,
      studentProfile: true,
    },
  });

  if (!user) throw new HttpError(404, "Student not found");

  // Fetch all counts & dashboard content concurrently in parallel
  const [
    totalCourses,
    totalVideos,
    totalMaterials,
    userAttempts,
    passedAttemptsCount,
    completedProgressCount,
    recentMaterials,
    recentVideos,
    assessments,
  ] = await Promise.all([
    prisma.course.count({ where: { isActive: true } }),
    prisma.trainingVideo.count({ where: { isActive: true } }),
    prisma.learningMaterial.count({ where: { isActive: true } }),
    prisma.quizAttempt.findMany({
      where: { userId },
      include: {
        assessment: {
          select: { id: true, title: true, slug: true, skillCategory: true },
        },
      },
      orderBy: { completedAt: "desc" },
      take: 5,
    }),
    prisma.quizAttempt.count({
      where: { userId, isPassed: true },
    }),
    prisma.studentProgress.count({
      where: { userId, status: "COMPLETED" },
    }),
    prisma.learningMaterial.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        category: { select: { name: true, moduleType: true } },
        subcategory: { select: { name: true } },
      },
    }),
    prisma.trainingVideo.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        category: { select: { name: true, moduleType: true } },
        subcategory: { select: { name: true } },
      },
    }),
    prisma.assessment.findMany({
      where: { isActive: true, isPrivateLink: false },
      include: {
        attempts: {
          where: { userId },
          select: { id: true, score: true, totalMarks: true, percentage: true, isPassed: true, completedAt: true },
          take: 1,
        },
        _count: { select: { questions: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const runnableAssessments = assessments.filter((a) => a._count.questions > 0);
  const pendingAssessmentList = runnableAssessments.filter((a) => !a.attempts || a.attempts.length === 0);
  const passedPublicCount = runnableAssessments.filter((a) => a.attempts?.some((att) => att.isPassed)).length;

  const totalModules = totalVideos + totalMaterials + totalCourses + runnableAssessments.length;
  const completedCourses = Math.max(passedAttemptsCount, completedProgressCount);
  const pendingQuizzes = pendingAssessmentList.length;
  const pendingQuizSlug = pendingAssessmentList[0]?.slug ?? null;
  const pendingQuizTitle = pendingAssessmentList[0]?.title ?? null;
  const overallProgress = runnableAssessments.length > 0
    ? Math.min(100, Math.round((passedPublicCount / runnableAssessments.length) * 100))
    : 0;

  const result = {
    student: user,
    stats: {
      totalModules,
      completedCourses,
      pendingQuizzes,
      pendingQuizSlug,
      pendingQuizTitle,
      overallProgress,
    },
    recentMaterials,
    recentVideos,
    assessments,
    recentAttempts: userAttempts,
  };

  studentDashboardCache.set(userId, { data: result, timestamp: Date.now() });
  return result;
}

export async function getStudentProfile(userId: number) {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    include: {
      user: {
        select: { id: true, fullName: true, email: true, mobile: true, role: true },
      },
    },
  });
  return profile;
}

export async function updateStudentProfile(
  userId: number,
  data: {
    fullName?: string;
    course?: string;
    department?: string;
    rollNumber?: string;
    cgpa?: number;
    graduationYear?: number;
    backlogs?: number;
    dob?: string;
    bio?: string;
  }
) {
  if (data.fullName) {
    await prisma.user.update({
      where: { id: userId },
      data: { fullName: data.fullName },
    });
  }

  const profile = await prisma.studentProfile.upsert({
    where: { userId },
    update: {
      course: data.course,
      department: data.department,
      rollNumber: data.rollNumber,
      cgpa: data.cgpa !== undefined ? data.cgpa : undefined,
      graduationYear: data.graduationYear !== undefined ? Number(data.graduationYear) : undefined,
      backlogs: data.backlogs !== undefined ? Number(data.backlogs) : undefined,
      dob: data.dob ? new Date(data.dob) : undefined,
      bio: data.bio,
    },
    create: {
      userId,
      course: data.course,
      department: data.department,
      rollNumber: data.rollNumber,
      cgpa: data.cgpa !== undefined ? data.cgpa : undefined,
      graduationYear: data.graduationYear !== undefined ? Number(data.graduationYear) : undefined,
      backlogs: data.backlogs !== undefined ? Number(data.backlogs) : 0,
      dob: data.dob ? new Date(data.dob) : undefined,
      bio: data.bio,
    },
  });

  return profile;
}
