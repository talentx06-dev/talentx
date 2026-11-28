import { Suspense } from "react";
import { ToastProvider } from "@/components/admin/Toast";
import { LoginForm } from "./LoginForm";
import { Sparkles, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Admin Portal Sign In | TalentX",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <ToastProvider>
      <div className="grid min-h-dvh bg-slate-900 lg:grid-cols-[1.1fr_1fr]">
        <aside aria-hidden className="relative hidden overflow-hidden bg-gradient-to-br from-[#0B132B] via-[#0F172A] to-[#1E293B] lg:flex flex-col justify-between p-12 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(225,29,42,0.2),transparent_50%)] pointer-events-none" />
          
          <div className="relative z-10">
            <p className="font-display text-3xl font-extrabold tracking-[0.18em] text-white">
              TALENT<span className="text-[#E11D2A]">X</span>
            </p>
            <p className="mt-1 text-xs tracking-[0.25em] text-red-300 uppercase font-semibold">
              Training & Placement Administration
            </p>
          </div>

          <div className="relative z-10 my-auto py-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold mb-6">
              <ShieldCheck className="h-4 w-4" />
              TPO & Admin Portal
            </div>
            <h2 className="font-display text-4xl xl:text-5xl font-extrabold leading-tight text-white max-w-md">
              Complete Control Over Placement & Learning.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              Manage student registries, publish video masterclasses, upload role-specific resume templates, configure cognitive assessments, and track live student progress.
            </p>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/10 text-xs text-slate-400">
            © 2026 TalentX Portal • Secure Placement Cell Interface
          </div>
        </aside>

        <main className="flex items-center justify-center bg-white px-4 py-12 sm:px-10">
          <div className="w-full max-w-sm">
            <div className="mb-8 lg:hidden text-center">
              <p className="font-display text-3xl font-extrabold tracking-[0.18em] text-[#0B132B]">
                TALENT<span className="text-[#E11D2A]">X</span>
              </p>
              <p className="mt-1 text-[10px] tracking-[0.3em] text-[#E11D2A] uppercase font-bold">
                TPO & Admin Portal
              </p>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Admin Sign In</h1>
            <div className="mt-2 h-1 w-12 rounded-full bg-[#E11D2A]" />
            <p className="mt-3 text-xs text-slate-500">Sign in with your administrative credentials to manage TalentX.</p>

            <Suspense fallback={<div className="mt-8 h-80" />}>
              <LoginForm />
            </Suspense>
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}
