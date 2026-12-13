"use client";

import React from "react";
import Link from "next/link";
import {
  KeyRound,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { useForgotPassword } from "@/hooks/auth/useAuthFlows";

const INPUT_CLS =
  "h-[46px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-muted/80 focus:border-2 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-cyan/20 transition-all";

export default function ForgotPasswordPage() {
  const {
    email,
    setEmail,
    resetSent,
    loading,
    ableToResend,
    ableToResendTimer,
    handleForgotPassword,
  } = useForgotPassword();

  return (
    <AuthShell>
      <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
        <div className="flex size-10 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
          {resetSent ? (
            <CheckCircle2 className="size-5" />
          ) : (
            <KeyRound className="size-5" />
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
            PASSWORD RECOVERY
          </p>
          <h2 className="text-[28px] sm:text-[34px] font-semibold leading-[1.08] tracking-tight text-ink">
            {resetSent ? "Check your email." : "Forgot your password?"}
          </h2>
          <p className="text-[14px] leading-[1.5] text-ink-muted">
            {resetSent
              ? `If an account exists for ${email}, we’ve sent a password reset link.`
              : "Enter your email to request a password reset link."}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="recovery-email"
            className="text-[12px] font-semibold text-ink"
          >
            Email
          </label>
          <input
            id="recovery-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLS}
          />
        </div>

        <button
          type="submit"
          disabled={loading || (!ableToResend && resetSent)}
          className="flex h-[48px] w-full items-center justify-between rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-60 transition-all cursor-pointer"
        >
          <span>
            {loading
              ? "Sending..."
              : !ableToResend && resetSent
              ? `Resend available in ${ableToResendTimer}s`
              : "Send Reset Link"}
          </span>
          {loading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <ArrowRight className="size-5" />
          )}
        </button>

        <Link
          href="/login"
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-surface text-[14px] font-semibold text-brand hover:bg-soft transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Login</span>
        </Link>

        <p className="text-[12px] leading-[1.6] text-ink-muted">
          Follow the link in your email to choose a new password. The reset link
          expires in 30 minutes.
        </p>
      </form>
    </AuthShell>
  );
}
