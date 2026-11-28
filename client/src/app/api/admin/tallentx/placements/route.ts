import { methods, route } from "@/server/http/route";
import {
  createPlacementApplication,
  listPlacementApplications,
} from "@/server/modules/tallentx/tallentx.admin.service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createPlacementSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  package: z.string().min(1),
  appliedDate: z.string().min(1),
  status: z.string().default("Pending"),
  round: z.string().default("Application Under Review"),
  feedback: z.string().optional(),
  studentName: z.string().optional(),
  studentEmail: z.string().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async (ctx) => {
    const url = new URL(ctx.req.url);
    const search = url.searchParams.get("search") || undefined;
    const status = url.searchParams.get("status") || undefined;
    return { placements: await listPlacementApplications({ search, status }) };
  }),
  POST: route({ auth: "user", body: createPlacementSchema }, async (ctx) => {
    return { placement: await createPlacementApplication(ctx.body) };
  }),
});
