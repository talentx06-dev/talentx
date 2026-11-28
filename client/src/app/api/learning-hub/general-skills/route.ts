import { methods, route } from "@/server/http/route";
import { getGeneralSkillsData } from "@/server/modules/tallentx/tallentx.learning.service";

export const dynamic = "force-dynamic";

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({}, async (ctx) => {
    return await getGeneralSkillsData(ctx.user?.id);
  }),
});
