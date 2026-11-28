import { methods, route } from "@/server/http/route";
import { createJobOpportunity, listJobOpportunities } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createJobSchema = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  companyLogo: z.string().optional(),
  package: z.string().min(1),
  location: z.string().min(1),
  eligibility: z.string().min(1),
  driveDate: z.string().min(1),
  status: z.string().optional(),
  evaluatedSkills: z.array(z.string()).default([]),
  description: z.string().optional(),
  applyUrl: z.string().optional(),
  assessmentSlug: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async () => {
    return { jobs: await listJobOpportunities() };
  }),
  POST: route({ auth: "user", body: createJobSchema }, async (ctx) => {
    return { job: await createJobOpportunity(ctx.body) };
  }),
});
