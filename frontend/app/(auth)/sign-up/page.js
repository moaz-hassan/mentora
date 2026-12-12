"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import registerApiCall from "@/lib/apiCalls/auth/register.apiCalls";
import AuthShell from "@/components/auth/AuthShell";

const INPUT_CLS =
  "h-[44px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-muted/80 focus:border-2 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-cyan/20 transition-all";

export default function RegisterPage() {
  const [registerData, setRegisterData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      const response = await registerApiCall(
        registerData.first_name,
        registerData.last_name,
        registerData.email,
        registerData.password,
        registerData.confirmPassword
      );
      if (response.success) {
        toast.success(response.message || "Registration successful! Check your email to verify.");
        setRegistered(true);
      } else {
        toast.error(response.error || response.message || "Registration failed");
      }
    } catch (error) {
      toast.error(error.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      {registered ? (
        <div className="flex flex-col items-start gap-5 py-2">
          <div className="flex size-12 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
            <CheckCircle2 className="size-6" />
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
              CHECK YOUR INBOX
            </p>
            <h2 className="text-[32px] font-semibold leading-[1.1] text-ink">
              Verify your email.
            </h2>
            <p className="text-[14px] leading-[1.6] text-ink-muted">
              We sent a verification link to{" "}
              <span className="font-semibold text-ink">{registerData.email}</span>.
              Verify your account, then sign in to start learning.
            </p>
          </div>
          <Link
            href="/login"
            className="flex h-[48px] w-full items-center justify-between rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground hover:bg-brand-hover transition-all"
          >
            <span>Continue to Login</span>
            <ArrowRight className="size-5" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
              LET CURIOSITY LEAD
            </p>
            <h2 className="text-[28px] sm:text-[32px] font-semibold leading-[1.08] tracking-tight text-ink">
              Create your account.
            </h2>
            <p className="text-[13px] leading-[1.5] text-ink-muted">
              A clear first step toward your next course.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="first-name" className="text-[12px] font-semibold text-ink">
                  First name
                </label>
                <input
                  id="first-name"
                  type="text"
                  required
                  placeholder="First name"
                  value={registerData.first_name}
                  onChange={(e) => setRegisterData({ ...registerData, first_name: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="last-name" className="text-[12px] font-semibold text-ink">
                  Last name
                </label>
                <input
                  id="last-name"
                  type="text"
                  required
                  placeholder="Last name"
                  value={registerData.last_name}
                  onChange={(e) => setRegisterData({ ...registerData, last_name: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="reg-email" className="text-[12px] font-semibold text-ink">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                className={INPUT_CLS}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="reg-password" className="text-[12px] font-semibold text-ink">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Min. 8 chars with uppercase, number & symbol"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  className={`${INPUT_CLS} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 flex size-9 items-center justify-center rounded-[8px] text-ink-muted hover:text-ink cursor-pointer"
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="reg-confirm" className="text-[12px] font-semibold text-ink">
                Confirm password
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={registerData.confirmPassword}
                  onChange={(e) =>
                    setRegisterData({ ...registerData, confirmPassword: e.target.value })
                  }
                  className={`${INPUT_CLS} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 flex size-9 items-center justify-center rounded-[8px] text-ink-muted hover:text-ink cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-[18px]" />
                  ) : (
                    <Eye className="size-[18px]" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-[48px] w-full items-center justify-between rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-60 transition-all cursor-pointer"
          >
            <span>{loading ? "Creating account..." : "Create Account"}</span>
            {loading ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
          </button>

          <p className="text-center text-[13px] text-ink-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand hover:text-brand-hover hover:underline">
              Login
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
