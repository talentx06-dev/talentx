import { methods, route } from "@/server/http/route";
import { createAssessment, listAssessments } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createAssessmentSchema = z.object({
  title: z.string().min(1, "Assessment title is required"),
  slug: z.string().optional(),
  categoryId: z.number().int().optional(),
  subcategoryId: z.number().int().optional(),
  skillCategory: z.string().optional(),
  summary: z.string().optional(),
  coveredSkills: z.array(z.string()).optional(),
  durationMinutes: z.number().int().min(1).optional(),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  language: z.string().optional(),
  badgeText: z.string().optional(),
  trainingVideoUrl: z.string().optional(),
  passingScore: z.number().int().min(1).max(100).optional(),
  isPrivateLink: z.boolean().optional(),
  shuffleQuestions: z.boolean().optional(),
  allowedEmails: z.string().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async () => {
    return { assessments: await listAssessments() };
  }),
  POST: route({ auth: "user", body: createAssessmentSchema }, async (ctx) => {
    return { assessment: await createAssessment(ctx.body) };
  }),
});
