import { methods, route } from "@/server/http/route";
import { listAllAttempts } from "@/server/modules/tallentx/tallentx.admin.service";

export const dynamic = "force-dynamic";

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async () => {
    return { attempts: await listAllAttempts() };
  }),
});
