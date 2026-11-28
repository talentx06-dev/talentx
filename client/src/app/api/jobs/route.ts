import { methods, route } from "@/server/http/route";
import { applyForJob, listJobOpportunities } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const applySchema = z.object({
  jobId: z.number().int(),
  notes: z.string().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({}, async (ctx) => {
    const url = new URL(ctx.req.url);
    const search = url.searchParams.get("search") || undefined;
    const status = url.searchParams.get("status") || undefined;
    const jobs = await listJobOpportunities({ search, status, activeOnly: true });
    return { jobs };
  }),
  POST: route({ auth: "user", body: applySchema }, async (ctx) => {
    // Student applied via TPO: create persistent placement tracking application
    const application = await applyForJob(ctx.body.jobId, ctx.user.id);

    return {
      success: true,
      jobId: ctx.body.jobId,
      application,
      message: "Application submitted to TPO for campus drive verification.",
      appliedAt: new Date().toISOString(),
    };
  }),
});
