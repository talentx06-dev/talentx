import { methods, route } from "@/server/http/route";
import {
  deletePlacementApplication,
  updatePlacementApplication,
} from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const idParams = z.object({
  id: z.coerce.number().int(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  PUT: route({ auth: "user", params: idParams }, async (ctx) => {
    const updated = await updatePlacementApplication(ctx.params.id, ctx.body as any);
    return { placement: updated };
  }),
  DELETE: route({ auth: "user", params: idParams }, async (ctx) => {
    await deletePlacementApplication(ctx.params.id);
    return { success: true };
  }),
});
