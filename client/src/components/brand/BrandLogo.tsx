"use client";

import React, { useState } from "react";
import Image from "next/image";
import { BRAND } from "@/lib/constants";

export interface BrandLogoProps {
  variant?: "dark" | "light" | "original";
  size?: "sm" | "md" | "lg" | "xl" | "custom";
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  showText?: boolean;
}

const SIZE_CONFIG = {
  sm: { width: 50, height: 35, imgH: "h-8" },
  md: { width: 68, height: 47, imgH: "h-11" },
  lg: { width: 90, height: 62, imgH: "h-14" },
  xl: { width: 120, height: 83, imgH: "h-20" },
  custom: { width: 68, height: 47, imgH: "h-11" },
} as const;

export function BrandLogo({
  variant = "dark",
  size = "md",
  priority = false,
  className = "",
  imageClassName = "",
}: BrandLogoProps) {
  const [imageError, setImageError] = useState(false);
  const config = SIZE_CONFIG[size] || SIZE_CONFIG.md;

  const isLight = variant === "light";

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none transition-transform duration-200 hover:scale-[1.02] ${
        isLight ? "bg-white px-2.5 py-1 rounded-xl shadow-xs" : ""
      } ${className}`}
    >
      {!imageError ? (
        <Image
          src="/tx-logo.png"
          alt={BRAND.name}
          width={config.width}
          height={config.height}
          priority={priority}
          onError={() => setImageError(true)}
          className={`${config.imgH} w-auto object-contain select-none ${imageClassName}`}
        />
      ) : (
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[#E11D2A] to-[#0B132B] text-white font-sans text-base font-black shadow-md">
          TX
        </span>
      )}
    </div>
  );
}
