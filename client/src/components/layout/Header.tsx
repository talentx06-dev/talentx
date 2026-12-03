"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useAuth } from "@/context/AuthContext";
import { BRAND } from "@/lib/constants";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { luxuryEase } from "@/lib/motion";
import {
  Search,
  LogOut,
  ChevronDown,
  Shield,
  LayoutDashboard,
  UserCircle,
  AlertTriangle,
} from "lucide-react";

export function Header() {
  const router = useRouter();
  const { user, logout, activeQuizTitle, setActiveQuizTitle } = useAuth();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [showForceLogoutModal, setShowForceLogoutModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/learning-hub?q=${searchQuery.trim()}`)}`);
      return;
    }
    router.push(`/learning-hub?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const performLogout = async () => {
    setShowForceLogoutModal(false);
    setActiveQuizTitle(null);
    await logout();
    setIsUserMenuOpen(false);
    router.push("/login");
  };

  const handleLogout = async () => {
    if (activeQuizTitle) {
      setIsUserMenuOpen(false);
      setShowForceLogoutModal(true);
      return;
    }
    await performLogout();
  };

  return (
    <>
      {/* Top accent progress indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#E11D2A] via-[#EF4444] to-[#0B132B] origin-left z-50 pointer-events-none"
      />

      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs">
        {/* Top Announcement Bar */}
        <div className="bg-[#0B132B] py-1.5 px-4 text-center text-[11px] uppercase tracking-[0.22em] text-white/95 font-medium border-b border-red-900/40">
          <span className="inline-block w-2 h-2 rounded-full bg-[#E11D2A] animate-pulse mr-2 align-middle" />
          TalentX • Talent Development & Placement Portal • Campus Ready
        </div>

        {/* Main Navbar: TX Logo on Left, Search Bar Center, Sign In/Register on Right */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand Logo (TX Emblem) */}
          <Link
            href={user ? "/dashboard" : "/"}
            className="flex items-center justify-center py-1 transition-transform duration-200 hover:scale-[1.02] shrink-0"
            aria-label={`${BRAND.name} — Home`}
          >
            <BrandLogo size="md" priority />
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-sm sm:max-w-md mx-2 sm:mx-6">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search modules & assessments…"
                className="w-full rounded-full border border-slate-200 bg-slate-50/80 py-1.5 pl-3.5 pr-8 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#E11D2A] focus:bg-white focus:ring-2 focus:ring-red-500/10"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E11D2A] cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* Actions: Account / Login */}
          <div className="flex items-center gap-2 sm:gap-3 text-slate-800 shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                {/* Admin shortcut button if admin */}
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin/dashboard"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B132B] text-white hover:bg-[#152243] text-xs font-semibold transition-colors"
                  >
                    <Shield className="h-3 w-3 text-red-400" />
                    Admin Panel
                  </Link>
                )}

                {/* Account dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-[#E11D2A] to-[#0B132B] text-[11px] font-bold text-white uppercase shadow-xs">
                      {user.fullName.charAt(0)}
                    </div>
                    <div className="hidden sm:flex flex-col text-left">
                      <span className="font-semibold text-slate-800 leading-tight max-w-[110px] truncate">
                        {user.fullName}
                      </span>
                      <span className="text-[10px] text-[#E11D2A] font-medium">
                        {user.role === "ADMIN" ? "Administrator" : "Student"}
                      </span>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.18, ease: luxuryEase }}
                        className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-50 text-xs"
                        onMouseLeave={() => setIsUserMenuOpen(false)}
                      >
                        <div className="px-3 py-2 border-b border-slate-100">
                          <p className="font-semibold text-slate-900 truncate">{user.fullName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        </div>

                        <div className="py-1">
                          <Link
                            href="/dashboard"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-red-50 hover:text-[#E11D2A] rounded-lg transition-colors font-medium"
                          >
                            <LayoutDashboard className="h-3.5 w-3.5" />
                            Dashboard
                          </Link>
                          <Link
                            href="/profile"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-red-50 hover:text-[#E11D2A] rounded-lg transition-colors font-medium"
                          >
                            <UserCircle className="h-3.5 w-3.5" />
                            Student Profile
                          </Link>
                          {user.role === "ADMIN" && (
                            <Link
                              href="/admin/dashboard"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3 py-2 text-[#0B132B] hover:bg-slate-100 rounded-lg transition-colors font-medium"
                            >
                              <Shield className="h-3.5 w-3.5 text-red-500" />
                              Admin Dashboard
                            </Link>
                          )}
                        </div>

                        <div className="border-t border-slate-100 pt-1">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer font-medium"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-[#E11D2A] hover:bg-red-50/50 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="px-3.5 py-1.5 rounded-lg bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-sm shadow-red-600/20 active:scale-[0.98] transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Active Quiz Sign-Out Warning & Force Logout Modal */}
      {showForceLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 text-center">
            <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Test in Progress!</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              You are currently attending{" "}
              <strong className="text-slate-900">{activeQuizTitle}</strong>. If you sign out now,
              your current test session will end and unsaved answers will be lost.
            </p>
            <p className="mt-2 text-[11px] font-semibold text-rose-600">
              Do you still want to force logout?
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowForceLogoutModal(false)}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={performLogout}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white text-xs font-bold shadow-md shadow-red-600/20 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Force Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
