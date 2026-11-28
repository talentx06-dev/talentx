import { methods, route } from "@/server/http/route";
import { createResumeTemplate, listResumeTemplates } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createTemplateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.string().min(1),
  targetRole: z.string().min(1),
  fileUrl: z.string().min(1),
  previewImageUrl: z.string().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async () => {
    return { templates: await listResumeTemplates() };
  }),
  POST: route({ auth: "user", body: createTemplateSchema }, async (ctx) => {
    return { template: await createResumeTemplate(ctx.body) };
  }),
});
