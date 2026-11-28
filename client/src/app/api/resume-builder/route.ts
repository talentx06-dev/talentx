import { methods, route } from "@/server/http/route";
import { getResumeBuilderData } from "@/server/modules/tallentx/tallentx.resume.service";

export const dynamic = "force-dynamic";

/** GET /api/resume-builder → training videos and sample resume templates. */
export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({}, async () => {
    return await getResumeBuilderData();
  }),
});
