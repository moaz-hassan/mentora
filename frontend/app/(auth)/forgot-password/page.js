"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { KeyRound, ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import forgotPassword from "@/lib/apiCalls/auth/forgotPassword.apiCall";
import AuthShell from "@/components/auth/AuthShell";

const STORAGE_KEY = "forgot_password_timer";

const INPUT_CLS =
  "h-[46px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-muted/80 focus:border-2 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-cyan/20 transition-all";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ableToResend, setAbleToResend] = useState(true);
  const [ableToResendTimer, setAbleToResendTimer] = useState(60);

  useEffect(() => {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      try {
        const { email: storedEmail, expiresAt } = JSON.parse(storedData);
        const now = Date.now();
        if (expiresAt > now) {
          setEmail(storedEmail);
          setResetSent(true);
          setAbleToResend(false);
          setAbleToResendTimer(Math.ceil((expiresAt - now) / 1000));
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (!resetSent || ableToResend) return;
    const interval = setInterval(() => {
      setAbleToResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setAbleToResend(true);
          localStorage.removeItem(STORAGE_KEY);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [resetSent, ableToResend]);

  const handleForgotPassword = async (e) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      const response = await forgotPassword(email);
      if (response.success) {
        toast.success(response.message || "Reset link sent if account exists.");
        const expiresAt = Date.now() + 60000;
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ email, expiresAt }));
        setResetSent(true);
        setAbleToResend(false);
        setAbleToResendTimer(60);
      } else {
        toast.error(response.error || response.message || "Failed to send reset link");
      }
    } catch (error) {
      toast.error(error.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
        <div className="flex size-10 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
          {resetSent ? <CheckCircle2 className="size-5" /> : <KeyRound className="size-5" />}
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
          <label htmlFor="recovery-email" className="text-[12px] font-semibold text-ink">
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
          {loading ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
        </button>

        <Link
          href="/login"
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-surface text-[14px] font-semibold text-brand hover:bg-soft transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Login</span>
        </Link>

        <p className="text-[12px] leading-[1.6] text-ink-muted">
          Follow the link in your email to choose a new password. The reset link expires in 30 minutes.
        </p>
      </form>
    </AuthShell>
  );
}
