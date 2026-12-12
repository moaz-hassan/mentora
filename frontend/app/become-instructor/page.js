"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  BookOpen,
  Users,
  DollarSign,
  Award,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Sparkles,
  Info,
} from "lucide-react";
import { becomeInstructor } from "@/lib/apiCalls/users/becomeInstructor.apiCall";
import { toast } from "sonner";
import Cookies from "js-cookie";

const BENEFITS = [
  {
    icon: BookOpen,
    title: "Studio Curriculum Builder",
    description:
      "Author chapters, upload 1080p HLS lessons, attach Supabase labs, and build graded quizzes in one workspace.",
  },
  {
    icon: Users,
    title: "Real-Time Student Community",
    description:
      "Engage learners inside dedicated Socket.io course rooms and answer questions as they progress.",
  },
  {
    icon: DollarSign,
    title: "80% Net Stripe Payouts",
    description:
      "Monetize your engineering & design expertise with transparent revenue splits and scheduled Stripe payouts.",
  },
  {
    icon: Award,
    title: "Verified Impact & Analytics",
    description:
      "Track completion funnels, lesson drop-offs, quiz mastery, and verified student certificates.",
  },
];

export default function BecomeInstructorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleBecomeInstructor = async () => {
    setLoading(true);
    try {
      const response = await becomeInstructor();

      if (response.success) {
        setSuccess(true);
        toast.success(response.message);

        const userData = JSON.parse(Cookies.get("user") || "{}");
        userData.role = "instructor";
        Cookies.set("user", JSON.stringify(userData));

        setTimeout(() => {
          router.push("/dashboard/instructor");
        }, 1800);
      } else {
        toast.error(response.message || "Failed to become instructor");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-ink">
        <div className="max-w-md rounded-[24px] border border-border bg-surface p-10 text-center shadow-[0_12px_32px_rgba(20,45,48,0.08)]">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-brand-tint text-brand">
            <CheckCircle2 className="size-8" />
          </div>
          <h1 className="mb-2 text-2xl font-semibold text-ink">
            Welcome to Instructor Studio!
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-ink-muted">
            Your account has been upgraded to Instructor. Redirecting you to
            your Creator Workspace...
          </p>
          <Loader2 className="mx-auto size-6 animate-spin text-brand" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-canvas text-ink">

      <main className="flex-1">
        {/* Deep-Teal Editorial Hero */}
        <section className="bg-gradient-to-br from-[#092D2C] via-[#0B494E] to-[#087F79] text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
            <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[#66D9C6]/35 bg-[#66D9C6]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#66D9C6]">
              <Sparkles className="size-3.5" />
              Teach on Mentora
            </div>

            <h1 className="mx-auto max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Share your craft. Inspire thousands of builders.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[#E0F3EE]">
              Join Mentora&apos;s community of senior engineers, architects, and
              designers. Publish structured tracks with HLS streaming, live
              rooms, and transparent Stripe payouts.
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={handleBecomeInstructor}
                disabled={loading}
                className="inline-flex h-13 cursor-pointer items-center gap-2.5 rounded-[12px] bg-white px-7 text-base font-semibold text-[#087F79] shadow-lg transition-colors hover:bg-[#E0F3EE] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    Activating Instructor Studio...
                  </>
                ) : (
                  <>
                    <GraduationCap className="size-5" />
                    Become an Instructor
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-12 text-center">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              CREATOR TOOLS & BENEFITS
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-ink">
              Everything you need to teach at enterprise quality
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-[20px] border border-border bg-surface p-6 transition-all hover:border-brand/50 hover:shadow-[0_10px_28px_rgba(20,45,48,0.07)]"
                >
                  <div className="mb-4 flex size-11 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-ink">
                    {benefit.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA & Eligibility Note */}
        <section className="mx-auto max-w-5xl space-y-6 px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-[28px] bg-gradient-to-r from-[#0B494E] to-[#087F79] p-8 text-center text-white sm:p-12">
            <h2 className="mb-3 text-2xl font-semibold sm:text-3xl">
              Ready to launch your first course?
            </h2>
            <p className="mx-auto mb-7 max-w-xl text-sm leading-relaxed text-[#E0F3EE] sm:text-base">
              Upgrade your account in one click and unlock the full Mentora
              Instructor Studio immediately.
            </p>
            <button
              type="button"
              onClick={handleBecomeInstructor}
              disabled={loading}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-[12px] bg-white px-7 text-sm font-semibold text-[#087F79] transition-colors hover:bg-[#E0F3EE] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Get Started Now
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>

          <div className="flex items-start gap-3 rounded-[16px] border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-ink">
            <Info className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
            <p className="text-xs leading-relaxed text-ink-muted">
              <strong className="font-semibold text-ink">Note:</strong> Only
              student accounts without active course enrollments can switch
              directly to an instructor account. Complete or unenroll from
              active courses first if needed.
            </p>
          </div>
        </section>
      </main>

    </div>
  );
}
