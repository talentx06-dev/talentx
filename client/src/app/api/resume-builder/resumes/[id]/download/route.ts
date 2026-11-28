import { methods, route } from "@/server/http/route";
import { incrementResumeDownload } from "@/server/modules/tallentx/tallentx.resume.service";
import { z } from "zod";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  POST: route({ params: idParams }, async (ctx) => {
    const updated = await incrementResumeDownload(ctx.params.id);
    return { success: true, downloadCount: updated.downloadCount };
  }),
});
