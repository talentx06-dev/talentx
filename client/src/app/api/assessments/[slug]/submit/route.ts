import { methods, route } from "@/server/http/route";
import { submitQuizAnswers } from "@/server/modules/tallentx/tallentx.assessment.service";
import { z } from "zod";

const slugParams = z.object({
  slug: z.string().min(1),
});

const submitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.number().int(),
      selectedOptionId: z.number().int().nullable().optional(),
    })
  ),
  timeSpentSeconds: z.number().int().min(0),
  inviteToken: z.string().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  POST: route({ auth: "user", params: slugParams, body: submitSchema }, async (ctx) => {
    const result = await submitQuizAnswers(ctx.params.slug, ctx.user.id, ctx.body);
    return result;
  }),
});
