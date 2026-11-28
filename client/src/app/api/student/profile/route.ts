import { methods, route } from "@/server/http/route";
import { getStudentProfile, updateStudentProfile } from "@/server/modules/tallentx/tallentx.student.service";
import { z } from "zod";

const updateProfileSchema = z.object({
  fullName: z.string().min(1).optional(),
  course: z.string().optional(),
  department: z.string().optional(),
  rollNumber: z.string().optional(),
  cgpa: z.number().min(0).max(10).optional(),
  graduationYear: z.number().int().optional(),
  backlogs: z.number().int().min(0).optional(),
  dob: z.string().optional(),
  bio: z.string().optional(),
});

export const { GET, POST, PUT, PATCH, DELETE } = methods({
  GET: route({ auth: "user" }, async (ctx) => {
    return { profile: await getStudentProfile(ctx.user.id) };
  }),
  PUT: route({ auth: "user", body: updateProfileSchema }, async (ctx) => {
    return { profile: await updateStudentProfile(ctx.user.id, ctx.body) };
  }),
});
