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
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", folder);

      const res = await fetch("/api/admin/tallentx/upload-file", {
        method: "POST",
        body: data,
        credentials: "include",
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }

      onChange(json.url);
      setUploadedName(file.name);
      onUploaded?.({
        url: json.url,
        originalName: file.name,
        size: file.size,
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
