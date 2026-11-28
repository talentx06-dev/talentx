import { methods, route } from "@/server/http/route";
import { createMaterial, listMaterials } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createMaterialSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  fileUrl: z.string().min(1),
  fileType: z.string().optional(),
  fileSize: z.string().optional(),
  moduleType: z.enum(["RESUME_BUILDER", "GENERAL_SKILLS", "TECHNICAL_SKILLS", "EMPLOYABILITY_SKILLS"]),
  categoryId: z.number().int().optional(),
  subcategoryId: z.number().int().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async (ctx) => {
    const moduleType = ctx.url.searchParams.get("moduleType") || undefined;
    return { materials: await listMaterials(moduleType) };
  }),
  POST: route({ auth: "user", body: createMaterialSchema }, async (ctx) => {
    return { material: await createMaterial(ctx.body) };
  }),
});
