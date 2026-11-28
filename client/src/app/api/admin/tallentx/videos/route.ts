import { methods, route } from "@/server/http/route";
import { createVideo, listVideos } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createVideoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  videoUrl: z.string().min(1),
  thumbnailUrl: z.string().optional(),
  duration: z.string().min(1),
  moduleType: z.enum(["RESUME_BUILDER", "GENERAL_SKILLS", "TECHNICAL_SKILLS", "EMPLOYABILITY_SKILLS"]),
  categoryId: z.number().int().optional(),
  subcategoryId: z.number().int().optional(),
  sortOrder: z.number().int().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async (ctx) => {
    const moduleType = ctx.url.searchParams.get("moduleType") || undefined;
    return { videos: await listVideos(moduleType) };
  }),
  POST: route({ auth: "user", body: createVideoSchema }, async (ctx) => {
    return { video: await createVideo(ctx.body) };
  }),
});
