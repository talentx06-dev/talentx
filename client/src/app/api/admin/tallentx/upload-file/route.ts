import { NextRequest, NextResponse } from "next/server";
import { promises as fs, existsSync } from "fs";
import path from "path";
import { resolveUser } from "@/server/http/auth";
import { cookies, headers } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const cookieStore = await cookies();
    const headersList = await headers();
    const cookieRecord: Record<string, string> = {};
    cookieStore.getAll().forEach((c) => {
      cookieRecord[c.name] = c.value;
    });

    const user = await resolveUser(cookieRecord, headersList.get("authorization"));
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // 2. Read multipart form data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "resumes";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate size (max 25MB)
    const MAX_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File exceeds 25 MB limit" }, { status: 400 });
    }

    // Sanitize filename and create unique timestamped name
    const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const detectedExt = path.extname(originalName);
    const ext = detectedExt || (file.type.startsWith("image/") ? ".png" : ".pdf");
    const baseName = path.basename(originalName, detectedExt || ext);
    const uniqueFileName = `${baseName}-${Date.now().toString().slice(-6)}${ext}`;

    // Target upload folder in public directory
    const sanitizedFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "resumes";
    
    // Resolve public directory reliably across dev/prod environments
    let publicBase = path.join(process.cwd(), "public");
    if (!existsSync(publicBase) && existsSync(path.join(process.cwd(), "client", "public"))) {
      publicBase = path.join(process.cwd(), "client", "public");
    }
    const uploadDir = path.join(publicBase, "uploads", sanitizedFolder);
    await fs.mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, uniqueFileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    const publicUrl = `/uploads/${sanitizedFolder}/${uniqueFileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: uniqueFileName,
      originalName: file.name,
      size: file.size,
      mimeType: file.type,
    });
  } catch (err: any) {
    console.error("File upload error:", err);
    return NextResponse.json({ error: err?.message || "Failed to upload file" }, { status: 500 });
  }
}
