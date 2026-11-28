import React from "react";

/** Sleek, non-intrusive loading indicator shown during admin navigation transitions */
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[50vh] flex flex-col items-center justify-center py-16"
    >
      <div className="relative flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-slate-200 border-t-[#E11D2A]" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 animate-pulse">
        Loading module…
      </p>
    </div>
  );
}
