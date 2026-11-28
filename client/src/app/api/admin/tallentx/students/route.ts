import { methods, route } from "@/server/http/route";
import { listStudents } from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const listStudentsQuery = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().optional(),
  limit: z.coerce.number().int().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user", query: listStudentsQuery }, async (ctx) => {
    return await listStudents(ctx.query);
  }),
});
