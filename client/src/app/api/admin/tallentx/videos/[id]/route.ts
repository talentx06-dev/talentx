import { methods, route } from "@/server/http/route";
import { deleteVideo, updateVideo } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  PUT: route({ auth: "user", params: idParams }, async (ctx) => {
    return { video: await updateVideo(ctx.params.id, ctx.body) };
  }),
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deleteVideo(ctx.params.id);
    return { success: true };
  }),
});
