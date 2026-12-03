import { methods, route } from "@/server/http/route";
import { getAssessmentByShareToken } from "@/server/modules/tallentx/tallentx.assessment.service";
import { z } from "zod";

const tokenParams = z.object({
  token: z.string().min(1),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "optional", params: tokenParams }, async (ctx) => {
    return { assessment: await getAssessmentByShareToken(ctx.params.token, ctx.user?.id) };
  }),
});
