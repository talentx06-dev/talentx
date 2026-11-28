import { methods, route } from "@/server/http/route";
import { deleteJobOpportunity, updateJobOpportunity } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  PUT: route({ auth: "user", params: idParams }, async (ctx) => {
    const updated = await updateJobOpportunity(ctx.params.id, ctx.body as any);
    return { job: updated };
  }),
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deleteJobOpportunity(ctx.params.id);
    return { success: true };
  }),
});
