"use client";

import Link from "next/link";
import useAuthStore from "@/store/authStore";

export default function EditorialTeachCTA() {
  const { isAuthenticated, user } = useAuthStore();
  const ctaHref =
    isAuthenticated && user?.role === "instructor"
      ? "/dashboard/instructor"
      : "/become-instructor";

  return (
    <section className="mx-auto w-full max-w-[1280px] px-6 pb-16">
      <div className="relative overflow-hidden flex flex-col items-start justify-between gap-8 rounded-[28px] bg-gradient-to-br from-[#074F4B] via-[#086B66] to-[#0B7991] p-8 md:flex-row md:items-center md:p-12 shadow-[0_18px_44px_-12px_rgba(8,127,121,0.32)]">
        {/* Subtle luminous highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#66D9C6]/20 blur-3xl"
        />

        <div className="relative flex max-w-[576px] flex-col gap-2">
          <h2 className="font-editorial-serif text-[32px] font-semibold leading-[40px] tracking-[-0.25px] text-white sm:text-[36px] sm:leading-[42px]">
            Share what you know with learners everywhere
          </h2>
          <p className="font-editorial-mono text-[16px] leading-[26px] text-[#CFF4EC] sm:text-[17px]">
            Publish your own video course with built-in lesson hosting, student
            Q&amp;A, and global payouts.
          </p>
        </div>

        <Link
          href={ctaHref}
          className="font-editorial-mono relative inline-flex shrink-0 items-center justify-center rounded-full bg-white px-8 py-4 text-[14px] font-semibold tracking-[0.1px] text-[#065F5B] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#EFF5F4]"
        >
          Start teaching today
        </Link>
      </div>
    </section>
  );
}
