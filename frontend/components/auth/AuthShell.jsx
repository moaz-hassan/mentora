"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Mentora Authentication Shell:
 * One wide rounded teal editorial container spanning the viewport —
 * Left side holds the brand story & open-book sculpture;
 * Right side holds the crisp white (Light) / slate (Dark) form card sitting directly on top of the teal space.
 * Fits within 100dvh on desktop with zero scroll, without main Navbar/Footer.
 */
export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-dvh lg:h-dvh w-full overflow-x-hidden lg:overflow-hidden bg-gradient-to-b from-[#0A5259] via-[#11757A] to-[#07343E] dark:from-[#071E24] dark:via-[#0B343A] dark:to-[#051419] flex flex-col">
      {/* Subtle Atmospheric Radial Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-[-10%] h-[640px] w-[640px] rounded-full bg-[#68DDCE]/15 blur-[130px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-15%] left-[-8%] h-[520px] w-[520px] rounded-full bg-[#159D92]/20 blur-[120px]"
      />

      {/* Minimal Floating Utility Controls (NO main navbar) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] shrink-0 items-center justify-between px-5 pt-4 pb-1 md:px-10 lg:px-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-[10px] py-1 text-[#EAFBF5] hover:opacity-90 transition-opacity"
        >
          <span className="flex size-[32px] items-center justify-center rounded-[8px] bg-[#66D9C6] text-[15px] font-extrabold text-[#092D2C] shadow-sm">
            m⌁
          </span>
          <span className="text-[19px] font-bold tracking-tight">Mentora</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[#EAFBF5]">
            <ThemeToggle />
          </div>
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-[12px] font-semibold text-[#EAFBF5] backdrop-blur-md hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to home</span>
          </Link>
        </div>
      </div>

      {/* Wide Editorial Container spanning both sides, with white Form Card seated on its right half */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 min-h-0 items-center px-5 py-4 md:px-10 lg:px-14 lg:py-5">
        <div className="relative grid w-full lg:h-full lg:max-h-[640px] grid-cols-1 lg:grid-cols-12 items-center rounded-[28px] border border-[#A8EEE2]/20 bg-[#159D92]/15 backdrop-blur-md p-4 sm:p-6 lg:p-8 xl:p-10 gap-6 lg:gap-8 overflow-hidden">
          {/* Left Editorial Brand Story */}
          <section className="relative hidden lg:col-span-6 xl:col-span-7 lg:flex flex-col justify-between h-full py-2 pr-4">
            <div className="relative z-10 flex flex-col gap-4 max-w-[490px]">
              <div className="flex items-center gap-2.5">
                <span className="h-[2px] w-6 bg-[#68DDCE]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#68DDCE]">
                  LET CURIOSITY LEAD
                </span>
              </div>

              <h1 className="text-[48px] xl:text-[62px] font-semibold leading-[1.03] tracking-tight text-[#EAFBF5]">
                Your next
                <br />
                chapter
                <br />
                starts here.
              </h1>

              <p className="text-[15px] leading-[1.55] text-[#B3D9D4] max-w-[400px]">
                Explore a new subject. Find a fresh perspective. Make room for what’s possible.
              </p>
            </div>

            {/* Open Book Decorative Sculpture */}
            <div className="pointer-events-none relative -mx-4 -mb-2 flex justify-start opacity-95">
              <img
                src="/images/auth/open-book-sculpture.svg"
                alt=""
                aria-hidden="true"
                className="h-auto max-h-[175px] xl:max-h-[205px] w-auto object-contain select-none"
              />
            </div>

            <p className="relative z-10 text-[10px] font-medium uppercase tracking-[0.18em] text-[#A6D4D0]">
              MENTORA / A NEW CHAPTER
            </p>
          </section>

          {/* Right White Form Card seated directly inside the wide editorial container */}
          <section className="w-full max-w-[500px] mx-auto lg:col-span-6 xl:col-span-5 lg:max-w-none flex items-center justify-center">
            <div className="w-full rounded-[24px] bg-[#F5FAF8] dark:bg-[#162327] p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,26,43,0.3)] border border-white/60 dark:border-[#304347]">
              {children}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
