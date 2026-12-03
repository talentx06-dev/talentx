"use client";

import React, { use, Suspense } from "react";
import { AssessmentRunner } from "@/components/assessments/AssessmentRunner";

interface SharedTestPageProps {
  params: Promise<{ token: string }>;
}

export default function SharedTestPage({ params }: SharedTestPageProps) {
  const resolvedParams = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
          <p className="mt-4 text-xs font-semibold text-slate-600">Loading invited assessment…</p>
        </div>
      }
    >
      <AssessmentRunner inviteToken={resolvedParams.token} />
    </Suspense>
  );
}
