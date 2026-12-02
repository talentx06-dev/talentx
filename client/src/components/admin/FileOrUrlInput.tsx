"use client";

import React, { useRef, useState } from "react";
import { Upload, Check, Image as ImageIcon } from "lucide-react";

interface FileOrUrlInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  folder: "thumbnails" | "resumes" | "materials";
  accept?: string;
  buttonLabel?: string;
  uploadingLabel?: string;
  placeholder?: string;
  required?: boolean;
  accent?: "red" | "indigo" | "emerald" | "slate";
  previewType?: "image" | "none";
  helperText?: React.ReactNode;
  onUploaded?: (info: { url: string; originalName: string; size: number }) => void;
}

const ACCENT_STYLES: Record<NonNullable<FileOrUrlInputProps["accent"]>, { button: string; focus: string }> = {
  red: {
    button: "text-[#E11D2A] bg-red-50 hover:bg-red-100 border-red-200",
    focus: "focus:border-[#E11D2A]",
  },
  indigo: {
    button: "text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border-indigo-200",
    focus: "focus:border-indigo-600",
  },
  emerald: {
    button: "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200",
    focus: "focus:border-emerald-600",
  },
  slate: {
    button: "text-slate-700 bg-slate-100 hover:bg-slate-200 border-slate-200",
    focus: "focus:border-[#E11D2A]",
  },
};

const MAX_IMAGE_DIM = 1000;
const TARGET_MAX_BYTES = 450 * 1024; // ~450 KB keeps uploads and base64 fallback well under limits

async function compressImageIfNeeded(file: File): Promise<File> {
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return file;
  }

  // Already small enough and likely reasonable dimensions
  if (file.size <= 250 * 1024) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image"));
      el.src = objectUrl;
    });

    let { width, height } = img;
    if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
      const ratio = Math.min(MAX_IMAGE_DIM / width, MAX_IMAGE_DIM / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const toBlob = (type: string, quality: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

    let quality = 0.82;
    let blob = (await toBlob("image/webp", quality)) || (await toBlob("image/jpeg", quality));
    while (blob && blob.size > TARGET_MAX_BYTES && quality > 0.25) {
      quality -= 0.15;
      blob = (await toBlob("image/webp", quality)) || (await toBlob("image/jpeg", quality));
    }

    if (!blob) return file;
    if (blob.size >= file.size && file.size <= TARGET_MAX_BYTES) return file;

    const ext = blob.type === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    return new File([blob], `${baseName}${ext}`, { type: blob.type });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function FileOrUrlInput({
  label,
  value,
  onChange,
  folder,
  accept = "image/*",
  buttonLabel = "Upload Image",
  uploadingLabel = "Uploading...",
  placeholder = "Upload a local file or paste URL...",
  required = false,
  accent = "red",
  previewType = "none",
  helperText,
  onUploaded,
}: FileOrUrlInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const styles = ACCENT_STYLES[accent];

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setUploading(true);
    setUploadError(null);
    try {
      const fileToUpload = await compressImageIfNeeded(rawFile);

      const data = new FormData();
      data.append("file", fileToUpload);
      data.append("folder", folder);

      const res = await fetch("/api/admin/tallentx/upload-file", {
        method: "POST",
        body: data,
        credentials: "include",
      });

      const rawText = await res.text();
      let json: any = null;
      try {
        json = JSON.parse(rawText);
      } catch {
        json = null;
      }

      if (!res.ok) {
        if (res.status === 413 || rawText.toLowerCase().includes("request entity too large")) {
          throw new Error("File is too large for upload (max 4.5 MB). Please choose a smaller file or paste a URL.");
        }
        throw new Error(json?.error || rawText || `Upload failed (${res.status})`);
      }

      if (!json?.url) {
        throw new Error("Unexpected server response while uploading file.");
      }

      onChange(json.url);
      setUploadedName(rawFile.name);
      onUploaded?.({
        url: json.url,
        originalName: rawFile.name,
        size: fileToUpload.size,
      });
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err?.message || "Failed to upload file. Please try again.");
    } finally {
      setUploading(false);
      // Allow re-selecting the same file if needed
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="text-xs font-bold text-slate-700">{label}</label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer disabled:opacity-50 shrink-0 ${styles.button}`}
        >
          <Upload className="h-3 w-3" />
          {uploading ? uploadingLabel : buttonLabel}
        </button>
        <input
          type="file"
          ref={inputRef}
          accept={accept}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {uploadedName && (
        <div className="mb-1.5 flex items-center justify-between px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] text-emerald-800">
          <span className="flex items-center gap-1.5 truncate">
            <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>
              Uploaded: <strong>{uploadedName}</strong>
            </span>
          </span>
          <span className="text-[10px] text-emerald-600 font-medium shrink-0 ml-2">Ready</span>
        </div>
      )}

      {uploadError && (
        <p className="mb-1.5 text-[11px] font-medium text-rose-600">{uploadError}</p>
      )}

      <div className="flex items-center gap-2.5">
        {previewType === "image" && (
          <div className="h-9 w-12 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
            {value ? (
              <img
                src={value}
                alt="Thumbnail preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-4 w-4 text-slate-400" />
            )}
          </div>
        )}
        <input
          type="text"
          required={required}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            setUploadedName(null);
            onChange(e.target.value);
          }}
          className={`w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none font-mono text-[11px] ${styles.focus}`}
        />
      </div>

      {helperText && <p className="text-[10px] text-slate-500 mt-1">{helperText}</p>}
    </div>
  );
}
