import Link from "next/link";
import { BRAND } from "@/lib/constants";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Award, BookOpen, FileText } from "lucide-react";

const MODULE_LINKS = [
  { label: "Student Dashboard", href: "/dashboard" },
  { label: "Resume Builder", href: "/resume-builder" },
  { label: "Learning Hub", href: "/learning-hub" },
  { label: "General Skills & Aptitude", href: "/learning-hub#general-skills" },
  { label: "Technical Skills", href: "/learning-hub#technical-skills" },
  { label: "Employability Skills", href: "/learning-hub#employability-skills" },
];

const PORTAL_LINKS = [
  { label: "Student Login", href: "/login" },
  { label: "Student Registration", href: "/signup" },
  { label: "Admin Portal", href: "/admin/login" },
  { label: "Job Opportunities", href: "/jobs" },
  { label: "Placement Tracking", href: "/placements" },
];

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <p className="text-xs uppercase tracking-[0.2em] font-bold text-red-400">
        {title}
      </p>
      <ul className="mt-3.5 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="inline-block text-[14px] text-slate-300 transition-colors hover:text-white hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-[#0B132B] text-white border-t border-slate-800">
      {/* TalentX Value Badge Strip */}
      <div className="border-b border-slate-800 bg-[#070D1F]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <BookOpen className="h-4 w-4 text-[#E11D2A] shrink-0" />
              <p className="text-xs tracking-wider uppercase text-slate-300 font-medium">
                Comprehensive Learning Hub
              </p>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <FileText className="h-4 w-4 text-[#E11D2A] shrink-0" />
              <p className="text-xs tracking-wider uppercase text-slate-300 font-medium">
                ATS-Optimized Resume Builder
              </p>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <Award className="h-4 w-4 text-[#E11D2A] shrink-0" />
              <p className="text-xs tracking-wider uppercase text-slate-300 font-medium">
                Standardized Skill Assessments
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:pt-14">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div>
            <Link
              href="/"
              className="inline-block mb-4 focus-visible:outline-2 focus-visible:outline-red-400 rounded"
              aria-label={`${BRAND.name} — Home`}
            >
              <BrandLogo variant="light" size="lg" />
            </Link>
            <p className="max-w-[32ch] font-display text-2xl leading-snug text-white sm:text-3xl">
              Next-generation talent development & placement preparation.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              Empowering students with cognitive assessments, quantitative aptitude, technical engineering tracks, and professional resume building for top corporate recruitment drives.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12 pt-2">
            <LinkColumn title="Learning Modules" links={MODULE_LINKS} />
            <LinkColumn title="Portals & Access" links={PORTAL_LINKS} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-800 pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-400">
          <p className="tracking-wide">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-slate-400">
            <Link href="/privacy" className="hover:text-red-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-red-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/admin/login" className="hover:text-red-300 transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
