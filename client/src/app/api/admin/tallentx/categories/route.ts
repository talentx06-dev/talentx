import { methods, route } from "@/server/http/route";
import { createCategory, listAllCategories } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createCategorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  moduleType: z.enum(["RESUME_BUILDER", "GENERAL_SKILLS", "TECHNICAL_SKILLS", "EMPLOYABILITY_SKILLS"]),
  icon: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async () => {
    return { categories: await listAllCategories() };
  }),
  POST: route({ auth: "user", body: createCategorySchema }, async (ctx) => {
    return { category: await createCategory(ctx.body) };
  }),
});
