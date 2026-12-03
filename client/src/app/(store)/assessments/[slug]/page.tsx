"use client";

import React, { use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AssessmentRunner } from "@/components/assessments/AssessmentRunner";

interface AssessmentPageProps {
  params: Promise<{ slug: string }>;
}

function AssessmentPageInner({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite") || undefined;
  return <AssessmentRunner slug={slug} inviteToken={inviteToken} />;
}

export default function AssessmentPage({ params }: AssessmentPageProps) {
  const resolvedParams = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E11D2A] border-t-transparent" />
          <p className="mt-4 text-xs font-semibold text-slate-600">Loading assessment…</p>
        </div>
      }
    >
      <AssessmentPageInner slug={resolvedParams.slug} />
    </Suspense>
  );
}
