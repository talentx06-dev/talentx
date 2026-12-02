import { NextRequest, NextResponse } from "next/server";
import { promises as fs, existsSync } from "fs";
import path from "path";
import { resolveUser } from "@/server/http/auth";
import { cookies, headers } from "next/headers";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/server/config/env";

export const dynamic = "force-dynamic";

const cloudinaryEnabled = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

function uploadBufferToCloudinary(
  buf: Buffer,
  folder: string,
  resourceType: "image" | "raw" | "auto"
): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `talentx/${folder}`, resource_type: resourceType, unique_filename: true },
      (err, result) => {
        if (err || !result?.secure_url) {
          reject(err ?? new Error("Cloudinary upload failed"));
        } else {
          resolve(result.secure_url);
        }
      }
    );
    stream.end(buf);
  });
}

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

    const sanitizedFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "resumes";
    const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const detectedExt = path.extname(originalName);
    const ext = detectedExt || (file.type.startsWith("image/") ? ".png" : ".pdf");
    const baseName = path.basename(originalName, detectedExt || ext);
    const uniqueFileName = `${baseName}-${Date.now().toString().slice(-6)}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    let publicUrl: string | null = null;

    // On Vercel serverless, filesystem is read-only — try Cloudinary first, then local disk, then data URL fallback
    if (process.env.VERCEL && cloudinaryEnabled) {
      try {
        const resType = file.type.startsWith("image/") ? "image" : "raw";
        publicUrl = await uploadBufferToCloudinary(buffer, sanitizedFolder, resType);
      } catch (cloudErr) {
        console.warn("Cloudinary upload fallback triggered:", cloudErr);
      }
    }

    if (!publicUrl) {
      try {
        let publicBase = path.join(process.cwd(), "public");
        if (!existsSync(publicBase) && existsSync(path.join(process.cwd(), "client", "public"))) {
          publicBase = path.join(process.cwd(), "client", "public");
        }
        const uploadDir = path.join(publicBase, "uploads", sanitizedFolder);
        await fs.mkdir(uploadDir, { recursive: true });
        const filePath = path.join(uploadDir, uniqueFileName);
        await fs.writeFile(filePath, buffer);
        publicUrl = `/uploads/${sanitizedFolder}/${uniqueFileName}`;
      } catch (fsErr) {
        // Read-only filesystem fallback (e.g. Vercel without Cloudinary): try Cloudinary or inline Data URL
        if (cloudinaryEnabled) {
          try {
            const resType = file.type.startsWith("image/") ? "image" : "raw";
            publicUrl = await uploadBufferToCloudinary(buffer, sanitizedFolder, resType);
          } catch {
            // continue to data URI fallback
          }
        }
        if (!publicUrl) {
          if (file.size <= 4 * 1024 * 1024) {
            const mime = file.type || (ext === ".pdf" ? "application/pdf" : "image/png");
            publicUrl = `data:${mime};base64,${buffer.toString("base64")}`;
          } else {
            throw fsErr;
          }
        }
      }
    }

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
