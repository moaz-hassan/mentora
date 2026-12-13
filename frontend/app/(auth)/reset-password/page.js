"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import {
  KeyRound,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { useResetPassword } from "@/hooks/auth/useAuthFlows";

const INPUT_CLS =
  "h-[44px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-muted/80 focus:border-2 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-cyan/20 transition-all";

function ResetPasswordContent() {
  const {
    email,
    setEmail,
    token,
    setToken,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showNewPassword,
    toggleShowNewPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
    loading,
    resetSuccess,
    handleResetPassword,
  } = useResetPassword();

  return (
    <AuthShell>
      {resetSuccess ? (
        <div className="flex flex-col gap-5 py-2">
          <div className="flex size-12 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
            <CheckCircle2 className="size-6" />
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
              PASSWORD UPDATED
            </p>
            <h2 className="text-[32px] font-semibold leading-[1.1] text-ink">
              You’re all set.
            </h2>
            <p className="text-[14px] leading-[1.6] text-ink-muted">
              Your password has been updated and previous sessions have been
              signed out for security.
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
        <form onSubmit={handleResetPassword} className="flex flex-col gap-3.5">
          <div className="flex size-10 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
            <KeyRound className="size-5" />
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
              PASSWORD RECOVERY
            </p>
            <h2 className="text-[28px] sm:text-[32px] font-semibold leading-[1.08] tracking-tight text-ink">
              Choose a new password.
            </h2>
            <p className="text-[13px] leading-[1.5] text-ink-muted">
              Enter your verification code and a strong new password.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="reset-email"
                  className="text-[12px] font-semibold text-ink"
                >
                  Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLS}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="reset-token"
                  className="text-[12px] font-semibold text-ink"
                >
                  Reset code
                </label>
                <input
                  id="reset-token"
                  type="text"
                  required
                  placeholder="6-digit code"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className={INPUT_CLS}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="reset-new-pw"
                className="text-[12px] font-semibold text-ink"
              >
                New password
              </label>
              <div className="relative flex items-center">
                <input
                  id="reset-new-pw"
                  type={showNewPassword ? "text" : "password"}
                  required
                  placeholder="Min. 8 chars with uppercase, number & symbol"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`${INPUT_CLS} pr-11`}
                />
                <button
                  type="button"
                  onClick={toggleShowNewPassword}
                  className="absolute right-1.5 flex size-9 items-center justify-center rounded-[8px] text-ink-muted hover:text-ink cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="size-[18px]" />
                  ) : (
                    <Eye className="size-[18px]" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="reset-confirm-pw"
                className="text-[12px] font-semibold text-ink"
              >
                Confirm new password
              </label>
              <div className="relative flex items-center">
                <input
                  id="reset-confirm-pw"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${INPUT_CLS} pr-11`}
                />
                <button
                  type="button"
                  onClick={toggleShowConfirmPassword}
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
            <span>{loading ? "Updating password..." : "Reset Password"}</span>
            {loading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ArrowRight className="size-5" />
            )}
          </button>

          <Link
            href="/login"
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-surface text-[14px] font-semibold text-brand hover:bg-soft transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Login</span>
          </Link>
        </form>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas text-ink">
          Loading...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
