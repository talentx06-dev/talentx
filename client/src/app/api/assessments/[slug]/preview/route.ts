import { methods, route } from "@/server/http/route";
import { previewAssessmentQuestions } from "@/server/modules/tallentx/tallentx.assessment.service";
import { z } from "zod";

const slugParams = z.object({
  slug: z.string().min(1),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "optional", params: slugParams }, async (ctx) => {
    const inviteToken = ctx.url.searchParams.get("invite") || undefined;
    return { assessment: await previewAssessmentQuestions(ctx.params.slug, ctx.user?.id, inviteToken) };
  }),
});
