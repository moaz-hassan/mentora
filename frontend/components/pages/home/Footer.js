"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  PlayCircle,
  Globe,
  Mail,
} from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Learn",
    links: [
      { label: "Course Catalog", href: "/courses" },
      { label: "Guided Skill Paths", href: "/#skill-paths" },
      { label: "My Learning", href: "/enrollments" },
      { label: "Top Rated Courses", href: "/courses?sort=rating" },
    ],
  },
  {
    title: "Teach & Platform",
    links: [
      { label: "Become an Instructor", href: "/become-instructor" },
      { label: "Instructor Studio", href: "/dashboard/instructor" },
      { label: "About Mentora", href: "/about" },
      { label: "Help & FAQ", href: "/help" },
    ],
  },
  {
    title: "Your Account",
    links: [
      { label: "Sign In", href: "/login" },
      { label: "Create Free Account", href: "/sign-up" },
      { label: "Account Profile", href: "/profile" },
      { label: "Messages & Q&A", href: "/chats" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="w-full border-t border-border bg-soft text-ink dark:bg-[#0B1316]">
      <div className="mx-auto max-w-[1280px] px-6 pt-14 pb-10">
        {/* Top Newsletter & Dispatch Strip — Home Page Only */}
        {isHomePage && (
        <div className="mb-12 flex flex-col justify-between gap-6 rounded-[24px] border border-border bg-surface p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-lg space-y-1.5">
            <span className="font-editorial-mono inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-[11.5px] font-semibold text-brand">
              <Mail className="size-3.5" />
              Mentora Curriculum Dispatch
            </span>
            <h3 className="font-editorial-serif text-[26px] font-semibold leading-tight text-ink">
              Stay sharp with new courses &amp; skill paths.
            </h3>
            <p className="font-editorial-mono text-[13.5px] leading-[21px] text-ink-muted">
              A concise monthly digest of newly published courses, instructor
              notes, and learning tracks. No spam.
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="font-editorial-mono flex items-center gap-2.5 rounded-full border border-brand/30 bg-brand-tint/60 px-5 py-3 text-[13.5px] font-semibold text-brand">
                <CheckCircle2 className="size-4.5 shrink-0" />
                <span>You&apos;re subscribed to the Mentora Dispatch.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex w-full items-center rounded-full border border-border bg-canvas pl-4 pr-1.5 py-1.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for curriculum updates"
                  className="font-editorial-mono h-[36px] w-full bg-transparent px-2 text-[13.5px] text-ink placeholder:text-ink-muted/80 focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-editorial-mono inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-brand px-5 text-[13.5px] font-semibold text-brand-foreground transition-colors hover:bg-brand-hover cursor-pointer"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
        )}

        {/* Main Multi-Column Footer Grid */}
        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Platform Guarantees */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-4">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-sm">
                  <span className="text-[15px] font-bold leading-none">m⌁</span>
                </div>
                <span className="font-editorial-serif text-[26px] font-semibold tracking-tight text-ink">
                  Mentora
                </span>
              </Link>

              <p className="font-editorial-mono max-w-sm text-[13.5px] leading-[22px] text-ink-muted">
                An enterprise-grade learning platform built for deep skill
                mastery—combining adaptive HLS video, verified certificates, and
                direct mentorship.
              </p>

              {/* Trust Pill Strip */}
              <div className="flex flex-wrap gap-2 pt-1 font-editorial-mono text-[11.5px] font-semibold text-ink-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1">
                  <PlayCircle className="size-3.5 text-brand" />
                  HLS Streaming
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1">
                  <ShieldCheck className="size-3.5 text-brand-success" />
                  Verified Certificates
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1">
                  <Sparkles className="size-3.5 text-brand-cyan" />
                  AI-Reviewed Courses
                </span>
              </div>
            </div>
          </div>

          {/* 3 Structured Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-3.5">
                <h4 className="font-editorial-mono text-[12px] font-semibold uppercase tracking-[0.8px] text-ink">
                  {col.title}
                </h4>
                <ul className="space-y-2.5 font-editorial-mono text-[13.5px] text-ink-muted">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="transition-colors hover:text-brand"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal & Platform Status Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row font-editorial-mono text-[12.5px] text-ink-muted">
          <p>© {new Date().getFullYear()} Mentora LMS. All rights reserved.</p>

          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-[12px] font-medium text-ink">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-success opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-brand-success" />
            </span>
            <span>All learning services operational</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="size-3.5 text-brand" />
              English (Global)
            </span>
            <Link href="/help" className="hover:text-brand transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
