"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { Eye, EyeOff, Lock, Mail, Sparkles, User, Shield } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/dashboard";

  const { login } = useAuth();
  const toast = useToast();

  const [emailOrMobile, setEmailOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");

  const handleFillDemoStudent = () => {
    setEmailOrMobile("student@talentx.com");
    setPassword("Student@123");
  };

  const handleFillDemoAdmin = () => {
    setEmailOrMobile("talentx06@gmail.com");
    setPassword("Talent@2026");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setFieldErrors({});

    if (!emailOrMobile.trim()) {
      setFieldErrors((prev) => ({ ...prev, emailOrMobile: "Please enter your email or mobile" }));
      return;
    }
    if (!password) {
      setFieldErrors((prev) => ({ ...prev, password: "Password is required" }));
      return;
    }

    setIsLoading(true);
    try {
      const user = await login({
        emailOrMobile: emailOrMobile.trim(),
        password,
        remember,
      });
      toast.success("Welcome back to TalentX!");
      if (user.role === "ADMIN" && redirectUrl === "/dashboard") {
        router.push("/admin/dashboard");
      } else {
        router.push(redirectUrl);
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          setGeneralError(err.message || "Invalid credentials");
        }
      } else {
        const message = err instanceof Error ? err.message : "An unexpected error occurred. Please try again.";
        setGeneralError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#E11D2A] font-bold">
            TalentX Access
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome Back
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Sign in to access your student dashboard, assessments, and placement tools.
          </p>
        </div>

        {/* Demo Fast Login Helpers */}
        <div className="mt-5 p-3 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600">
          <p className="font-bold text-slate-800 text-[11px] mb-2 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#E11D2A]" />
            Quick Demo Autofill:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleFillDemoStudent}
              className="py-1.5 px-2 rounded-lg bg-white border border-slate-200 hover:border-[#E11D2A] text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <User className="h-3 w-3 text-[#E11D2A]" />
              Student Demo
            </button>
            <button
              type="button"
              onClick={handleFillDemoAdmin}
              className="py-1.5 px-2 rounded-lg bg-white border border-slate-200 hover:border-slate-800 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Shield className="h-3 w-3 text-[#0B132B]" />
              Admin Demo
            </button>
          </div>
        </div>

        {generalError && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
            {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            label="Email or Mobile"
            placeholder="Enter your email or mobile"
            value={emailOrMobile}
            onChange={(e) => setEmailOrMobile(e.target.value)}
            error={fieldErrors.emailOrMobile || fieldErrors.identifier}
            leftIcon={<Mail className="h-4 w-4" />}
            autoComplete="username"
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-8 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <Checkbox
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              label="Remember me on this device"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-full bg-[#E11D2A] hover:bg-[#C91824] text-white font-bold text-sm shadow-md shadow-red-600/25 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {isLoading ? "Signing in..." : "Sign In to TalentX"}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
          <span>New to TalentX? </span>
          <Link
            href={`/signup?redirect=${encodeURIComponent(redirectUrl)}`}
            className="font-bold text-[#E11D2A] hover:text-[#C91824]"
          >
            Create Student Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
