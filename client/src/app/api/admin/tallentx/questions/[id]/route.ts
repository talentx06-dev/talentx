import { methods, route } from "@/server/http/route";
import { deleteQuestion } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deleteQuestion(ctx.params.id);
    return { success: true };
  }),
});
