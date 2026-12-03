import { prisma } from "../../lib/prisma";

export async function getLearningHubOverview() {
  const categories = await prisma.learningCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: {
      subcategories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          _count: {
            select: {
              videos: true,
              materials: true,
              assessments: true,
              courses: true,
            },
          },
        },
      },
      _count: {
        select: {
          videos: true,
          materials: true,
          assessments: true,
          courses: true,
        },
      },
    },
  });

  return { categories };
}

export async function getGeneralSkillsData(userId?: number) {
  const category = await prisma.learningCategory.findFirst({
    where: { moduleType: "GENERAL_SKILLS", isActive: true },
    include: {
      subcategories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          videos: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
          materials: {
            where: { isActive: true },
            orderBy: { createdAt: "desc" },
          },
          assessments: {
            where: { isActive: true, isPrivateLink: false },
            include: {
              attempts: userId
                ? {
                    where: { userId },
                    select: { id: true, score: true, totalMarks: true, percentage: true, isPassed: true, completedAt: true },
                    take: 1,
                  }
                : false,
              _count: { select: { questions: true } },
            },
          },
        },
      },
    },
  });

  return { category };
}

export async function getTechnicalSkillsData(userId?: number) {
  const category = await prisma.learningCategory.findFirst({
    where: { moduleType: "TECHNICAL_SKILLS", isActive: true },
    include: {
      subcategories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          videos: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
          materials: {
            where: { isActive: true },
            orderBy: { createdAt: "desc" },
          },
          assessments: {
            where: { isActive: true, isPrivateLink: false },
            include: {
              attempts: userId
                ? {
                    where: { userId },
                    select: { id: true, score: true, totalMarks: true, percentage: true, isPassed: true, completedAt: true },
                    take: 1,
                  }
                : false,
              _count: { select: { questions: true } },
            },
          },
          courses: {
            where: { isActive: true },
          },
        },
      },
    },
  });

  return { category };
}

export async function getEmployabilitySkillsData(userId?: number) {
  const category = await prisma.learningCategory.findFirst({
    where: { moduleType: "EMPLOYABILITY_SKILLS", isActive: true },
    include: {
      subcategories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          videos: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
          materials: {
            where: { isActive: true },
            orderBy: { createdAt: "desc" },
          },
          assessments: {
            where: { isActive: true, isPrivateLink: false },
            include: {
              attempts: userId
                ? {
                    where: { userId },
                    select: { id: true, score: true, totalMarks: true, percentage: true, isPassed: true, completedAt: true },
                    take: 1,
                  }
                : false,
              _count: { select: { questions: true } },
            },
          },
        },
      },
    },
  });

  return { category };
}
