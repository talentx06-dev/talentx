import { methods, route } from "@/server/http/route";
import { listPlacementApplications } from "@/server/modules/tallentx/tallentx.admin.service";

export const dynamic = "force-dynamic";

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async (ctx) => {
    const url = new URL(ctx.req.url);
    const search = url.searchParams.get("search") || undefined;
    const status = url.searchParams.get("status") || undefined;

    // Filter by student identity so each student only sees their own applied applications
    const isStudent = ctx.user.role === "STUDENT";
    const userId = isStudent ? ctx.user.id : undefined;

    const placements = await listPlacementApplications({
      search,
      status,
      userId,
    });
    return { placements };
  }),
});
