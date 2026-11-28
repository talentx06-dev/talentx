import { methods, route } from "@/server/http/route";
import { deleteMaterial } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deleteMaterial(ctx.params.id);
    return { success: true };
  }),
});
