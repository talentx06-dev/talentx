import { methods, route } from "@/server/http/route";
import { getStudentDashboard } from "@/server/modules/tallentx/tallentx.student.service";

/** GET /api/student/dashboard → student dashboard statistics & recent content. */
export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async (ctx) => {
    const data = await getStudentDashboard(ctx.user.id);
    return data;
  }),
});
