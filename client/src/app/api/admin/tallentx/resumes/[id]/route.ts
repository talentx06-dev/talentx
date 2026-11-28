import { methods, route } from "@/server/http/route";
import { deleteResumeTemplate, updateResumeTemplate } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  PUT: route({ auth: "user", params: idParams }, async (ctx) => {
    return { template: await updateResumeTemplate(ctx.params.id, ctx.body) };
  }),
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deleteResumeTemplate(ctx.params.id);
    return { success: true };
  }),
});
