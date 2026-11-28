import { methods, route } from "@/server/http/route";
import { addQuestion } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

const addQuestionSchema = z.object({
  questionText: z.string().min(1),
  marks: z.number().int().min(1).optional(),
  explanation: z.string().optional(),
  sortOrder: z.number().int().optional(),
  options: z.array(
    z.object({
      optionText: z.string().min(1),
      isCorrect: z.boolean(),
      sortOrder: z.number().int().optional(),
    })
  ).min(2),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  POST: route({ auth: "user", params: idParams, body: addQuestionSchema }, async (ctx) => {
    return { question: await addQuestion(ctx.params.id, ctx.body) };
  }),
});
