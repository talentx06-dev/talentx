import { methods, route } from "@/server/http/route";
import { deleteAssessment, getAssessmentWithQuestions, updateAssessment } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user", params: idParams }, async (ctx) => {
    return { assessment: await getAssessmentWithQuestions(ctx.params.id) };
  }),
  PUT: route({ auth: "user", params: idParams }, async (ctx) => {
    return { assessment: await updateAssessment(ctx.params.id, ctx.body) };
  }),
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deleteAssessment(ctx.params.id);
    return { success: true };
  }),
});
