import { adminMethods, adminRoute } from "@/server/modules/admin/admin.route";
import { getStudentById, updateStudentStatus } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

const idParams = z.object({
  id: z.coerce.number().int(),
});

const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

export const { GET, POST, PUT, PATCH, DELETE } = adminMethods({
  GET: adminRoute({ params: idParams }, async (ctx) => {
    return { student: await getStudentById(ctx.params.id) };
  }),
  PATCH: adminRoute({ params: idParams, body: updateStatusSchema }, async (ctx) => {
    return { student: await updateStudentStatus(ctx.params.id, ctx.body.isActive) };
  }),
});
