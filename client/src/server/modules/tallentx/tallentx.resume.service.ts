import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";

export async function getResumeBuilderData() {
  const [videos, templates] = await Promise.all([
    prisma.trainingVideo.findMany({
      where: { moduleType: "RESUME_BUILDER", isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.resumeTemplate.findMany({
      where: { isActive: true },
      orderBy: { downloadCount: "desc" },
    }),
  ]);

  return { videos, templates };
}

export async function incrementResumeDownload(id: number) {
  const template = await prisma.resumeTemplate.findUnique({ where: { id } });
  if (!template) throw new HttpError(404, "Resume template not found");

  return await prisma.resumeTemplate.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  });
}
