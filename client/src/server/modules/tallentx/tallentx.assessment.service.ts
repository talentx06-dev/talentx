import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";

export async function getAssessmentBySlug(slug: string, userId?: number) {
  const assessment = await prisma.assessment.findUnique({
    where: { slug },
    include: {
      category: { select: { id: true, name: true, moduleType: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      _count: { select: { questions: true } },
      attempts: userId
        ? {
            where: { userId },
            orderBy: { completedAt: "desc" },
            take: 3,
            select: {
              id: true,
              score: true,
              totalMarks: true,
              percentage: true,
              isPassed: true,
              timeSpentSeconds: true,
              completedAt: true,
            },
          }
        : false,
    },
  });

  if (!assessment) throw new HttpError(404, "Assessment not found");
  return assessment;
}

export async function previewAssessmentQuestions(slug: string) {
  const assessment = await prisma.assessment.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
      skillCategory: true,
      questions: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          questionText: true,
          questionType: true,
          marks: true,
          sortOrder: true,
          options: {
            orderBy: { sortOrder: "asc" },
            select: { id: true, optionText: true, sortOrder: true },
          },
        },
      },
    },
  });

  if (!assessment) throw new HttpError(404, "Assessment not found");
  return assessment;
}

export async function getQuestionsForQuiz(slug: string) {
  const assessment = await prisma.assessment.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
      durationMinutes: true,
      passingScore: true,
      skillCategory: true,
      questions: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          questionText: true,
          questionType: true,
          marks: true,
          sortOrder: true,
          options: {
            orderBy: { sortOrder: "asc" },
            select: { id: true, optionText: true, sortOrder: true },
          },
        },
      },
    },
  });

  if (!assessment) throw new HttpError(404, "Assessment not found");
  return assessment;
}

export interface QuizSubmissionInput {
  answers: { questionId: number; selectedOptionId?: number | null }[];
  timeSpentSeconds: number;
}

export async function submitQuizAnswers(slug: string, userId: number, input: QuizSubmissionInput) {
  const assessment = await prisma.assessment.findUnique({
    where: { slug },
    include: {
      questions: {
        orderBy: { sortOrder: "asc" },
        include: {
          options: { orderBy: { sortOrder: "asc" } },
        },
      },
    },
  });

  if (!assessment) throw new HttpError(404, "Assessment not found");

  const answersMap = new Map<number, number | null>();
  input.answers.forEach((ans) => {
    answersMap.set(ans.questionId, ans.selectedOptionId ?? null);
  });

  let earnedScore = 0;
  let maxTotalMarks = 0;

  const evaluatedAnswers = assessment.questions.map((q) => {
    maxTotalMarks += q.marks;
    const selectedOptId = answersMap.get(q.id) ?? null;
    const correctOpt = q.options.find((o) => o.isCorrect);
    const isCorrect = selectedOptId !== null && correctOpt?.id === selectedOptId;

    if (isCorrect) {
      earnedScore += q.marks;
    }

    return {
      questionId: q.id,
      selectedOptionId: selectedOptId,
      isCorrect,
      correctOptionId: correctOpt?.id ?? null,
      questionText: q.questionText,
      marks: q.marks,
      explanation: q.explanation,
      options: q.options.map((o) => ({ id: o.id, optionText: o.optionText, isCorrect: o.isCorrect })),
    };
  });

  const percentage = maxTotalMarks > 0 ? (earnedScore / maxTotalMarks) * 100 : 0;
  const isPassed = percentage >= assessment.passingScore;

  // Persist attempt in database
  const attempt = await prisma.$transaction(async (tx) => {
    const createdAttempt = await tx.quizAttempt.create({
      data: {
        assessmentId: assessment.id,
        userId,
        score: earnedScore,
        totalMarks: maxTotalMarks,
        percentage,
        isPassed,
        timeSpentSeconds: input.timeSpentSeconds,
      },
    });

    for (const ea of evaluatedAnswers) {
      await tx.quizAnswer.create({
        data: {
          attemptId: createdAttempt.id,
          questionId: ea.questionId,
          selectedOptionId: ea.selectedOptionId,
          isCorrect: ea.isCorrect,
        },
      });
    }

    // Update student progress
    await tx.studentProgress.upsert({
      where: {
        userId_itemType_itemId: {
          userId,
          itemType: "ASSESSMENT",
          itemId: assessment.id,
        },
      },
      update: {
        status: isPassed ? "COMPLETED" : "IN_PROGRESS",
        progressPct: Math.round(percentage),
        completedAt: isPassed ? new Date() : undefined,
      },
      create: {
        userId,
        itemType: "ASSESSMENT",
        itemId: assessment.id,
        status: isPassed ? "COMPLETED" : "IN_PROGRESS",
        progressPct: Math.round(percentage),
        completedAt: isPassed ? new Date() : undefined,
      },
    });

    return createdAttempt;
  });

  return {
    attempt: {
      id: attempt.id,
      assessmentId: assessment.id,
      assessmentTitle: assessment.title,
      score: earnedScore,
      totalMarks: maxTotalMarks,
      percentage: Number(percentage.toFixed(1)),
      isPassed,
      timeSpentSeconds: input.timeSpentSeconds,
      completedAt: attempt.completedAt,
    },
    review: evaluatedAnswers,
  };
}

export async function getAttemptDetails(attemptId: number, userId: number) {
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      assessment: {
        select: { id: true, title: true, slug: true, skillCategory: true, passingScore: true },
      },
      answers: {
        include: {
          question: {
            include: {
              options: true,
            },
          },
        },
      },
    },
  });

  if (!attempt) throw new HttpError(404, "Attempt result not found");
  return attempt;
}
