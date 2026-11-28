import { methods, route } from "@/server/http/route";
import { createSubcategory } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createSubcategorySchema = z.object({
  categoryId: z.number().int(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  POST: route({ auth: "user", body: createSubcategorySchema }, async (ctx) => {
    return { subcategory: await createSubcategory(ctx.body) };
  }),
});
