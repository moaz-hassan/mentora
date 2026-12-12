import Link from "next/link";
import {
  PlayCircle,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Award,
  Users,
  BookOpen,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export const metadata = {
  title: "About Mentora — Enterprise Learning Platform",
  description:
    "Learn how Mentora empowers learners and industry experts with structured courses, adaptive HLS video, real-time mentorship, and verified credentials.",
};

const PILLARS = [
  {
    icon: PlayCircle,
    title: "Adaptive HLS Learning",
    description:
      "Stream studio-grade lessons with interactive chapters, playback controls, downloadable Supabase resources, and automatic progress sync.",
  },
  {
    icon: MessageSquare,
    title: "Real-Time Mentorship",
    description:
      "Connect directly with instructors and peers inside dedicated Socket.io course rooms for fast architectural feedback and code reviews.",
  },
  {
    icon: Award,
    title: "Verified QR Credentials",
    description:
      "Every completed track generates a tamper-proof PDF certificate with an instant public verification link ready for employers and LinkedIn.",
  },
  {
    icon: Sparkles,
    title: "AI-Assisted Quality & Study",
    description:
      "Peer-reviewed courses backed by Gemini AI curriculum screening and RAG-ready lesson metadata to guide learners without friction.",
  },
];

const STATS = [
  { value: "48,200+", label: "Active Learners", icon: Users },
  { value: "320+", label: "Peer-Reviewed Courses", icon: BookOpen },
  { value: "4.9 / 5", label: "Average Course Rating", icon: ShieldCheck },
  { value: "100%", label: "Verifiable Certificates", icon: Award },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col bg-canvas text-ink">

      <main className="flex-1">
        {/* Deep-Teal Editorial Hero */}
        <section className="bg-gradient-to-br from-[#092D2C] via-[#0B494E] to-[#087F79] text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#66D9C6]">
              ABOUT MENTORA
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Structured mastery for builders, engineers, and lifelong learners.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#E0F3EE]">
              Mentora was built to replace fragmented tutorials with cohesive,
              production-grade learning tracks — combining adaptive video labs,
              live mentor communities, and verifiable credentials in one calm
              workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/courses"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white px-6 text-sm font-semibold text-[#087F79] transition-colors hover:bg-[#E0F3EE]"
              >
                Explore Courses
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/become-instructor"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] border border-[#66D9C6]/45 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Teach on Mentora
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
            {STATS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-ink">
                      {item.value}
                    </p>
                    <p className="text-xs font-medium text-ink-muted">
                      {item.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Four Core Pillars */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-12 max-w-2xl">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              OUR PHILOSOPHY
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Designed for deep focus, not endless scrolling.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Every detail of Mentora — from distraction-free theater playback
              to structured quizzes and live instructor Q&A — is engineered to
              help you finish what you start.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-[20px] border border-border bg-surface p-7 transition-colors hover:border-brand/40"
                >
                  <div className="mb-4 flex size-11 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mission Split & Quality Standards */}
        <section className="border-y border-border bg-soft">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                QUALITY STANDARDS
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-ink">
                Every course is vetted before it reaches learners.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                Instructors on Mentora are practicing staff engineers,
                architects, and product designers. Before publishing, each
                submission undergoes automated AI curriculum checks and human
                editorial review.
              </p>
            </div>

            <div className="rounded-[20px] border border-border bg-surface p-7">
              <ul className="space-y-4">
                {[
                  "Structured chapter-by-chapter syllabus with measurable outcomes",
                  "Adaptive 1080p HLS video streams with downloadable lab materials",
                  "Graded chapter quizzes and instant progress persistence",
                  "Direct access to course chat rooms and instructor office hours",
                  "30-day money-back guarantee backed by transparent Stripe billing",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-ink">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-gradient-to-r from-[#0B494E] to-[#087F79] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#66D9C6]">
                HAVE QUESTIONS?
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Visit our Help Center & FAQ or start exploring today.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/help"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white px-5 text-sm font-semibold text-[#087F79] transition-colors hover:bg-[#E0F3EE]"
              >
                Visit Help & FAQ
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] border border-[#66D9C6]/45 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </section>
      </main>

    </div>
  );
}
