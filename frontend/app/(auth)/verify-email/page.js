"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2, Mail, ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import verifyEmailCall from "@/lib/apiCalls/auth/verifyEmail.apiCalls";
import AuthShell from "@/components/auth/AuthShell";

function VerifyEmailContent() {
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    const emailParam = searchParams.get("email");

    if (emailParam) {
      setEmail(emailParam);
    }

    if (token && emailParam) {
      verifyEmail(token, emailParam);
    } else {
      setStatus("error");
      setMessage("Invalid or missing verification link parameters.");
    }
  }, [searchParams]);

  const verifyEmail = async (token, emailVal) => {
    try {
      const response = await verifyEmailCall(token, emailVal);
      if (response.success) {
        setStatus("success");
        setMessage(
          response.message || "Your email has been verified successfully."
        );
      } else {
        setStatus("error");
        setMessage(response.message || "Verification link is invalid or expired.");
      }
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "An error occurred during verification.");
    }
  };

  return (
    <AuthShell
      eyebrow="ACCOUNT VERIFICATION"
      headline="Almost ready to begin."
      subtitle="We verify every learner account to keep your courses, certificates, and discussions secure."
    >
      <div className="flex flex-col items-center text-center">
        <div
          className={`mb-5 flex size-16 items-center justify-center rounded-2xl ${
            status === "success"
              ? "bg-brand-tint text-brand"
              : status === "error"
              ? "bg-brand-danger/10 text-brand-danger"
              : "bg-brand-tint text-brand"
          }`}
        >
          {status === "verifying" && (
            <Loader2 className="size-8 animate-spin" />
          )}
          {status === "success" && <CheckCircle2 className="size-8" />}
          {status === "error" && <XCircle className="size-8" />}
        </div>

        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          EMAIL VERIFICATION
        </p>
        <h2 className="mb-2 text-2xl font-semibold tracking-tight text-ink">
          {status === "verifying" && "Verifying your email..."}
          {status === "success" && "Email verified!"}
          {status === "error" && "Verification failed"}
        </h2>

        {email && (
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-medium text-ink-muted">
            <Mail className="size-3.5 text-brand" />
            <span>{email}</span>
          </div>
        )}

        <p className="mb-6 max-w-sm text-sm leading-relaxed text-ink-muted">
          {status === "verifying"
            ? "Please hold on while we confirm your verification token."
            : message}
        </p>

        {status === "success" && (
          <Link
            href="/login"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
          >
            Continue to Sign In
            <ArrowRight className="size-4" />
          </Link>
        )}

        {status === "error" && (
          <Link
            href="/login"
            className="inline-flex h-12 w-full items-center justify-center rounded-[12px] border border-border bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
          >
            Back to Sign In
          </Link>
        )}

        <p className="mt-6 text-xs text-ink-muted">
          Need assistance?{" "}
          <Link href="/help" className="font-semibold text-brand hover:underline">
            Visit Help Center
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-ink-muted">
          Verifying email...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
