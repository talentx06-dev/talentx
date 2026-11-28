import { methods, route } from "@/server/http/route";
import { getTechnicalSkillsData } from "@/server/modules/tallentx/tallentx.learning.service";

export const dynamic = "force-dynamic";

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({}, async (ctx) => {
    return await getTechnicalSkillsData(ctx.user?.id);
  }),
});
