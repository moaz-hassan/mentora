"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, Star, BookMarked } from "lucide-react";

export default function EditorialHero({
  totalCourses = 0,
  averageRating = 4.8,
  weeklyPick = null,
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/courses?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/courses");
    }
  };

  const countLead =
    totalCourses >= 20
      ? `Explore ${totalCourses.toLocaleString()}+ practical video courses`
      : "Explore practical video courses";

  const pickTitle = weeklyPick?.title || "Creative Systems & UI";
  const pickHref = weeklyPick?.id ? `/courses/${weeklyPick.id}` : "/courses";
  const displayRating =
    typeof averageRating === "number" && averageRating > 0
      ? averageRating.toFixed(1)
      : "4.8";

  return (
    <section className="mx-auto w-full max-w-[1280px] px-6 pt-12 pb-16 lg:pt-16 lg:pb-16">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Editorial Headline, Subcopy, Search Pill, Trust Row */}
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <h1 className="font-editorial-serif text-[42px] font-semibold leading-[1.12] tracking-[-0.5px] text-ink sm:text-[52px] sm:leading-[58px]">
            Learn something
            <br />
            worth keeping.
          </h1>

          <p className="font-editorial-mono max-w-[580px] text-[16px] leading-[26px] text-ink-muted sm:text-[17px]">
            {countLead} taught by working practitioners—from coding and product
            design to photography and music.
          </p>

          {/* Hero Search Pill */}
          <form
            onSubmit={handleSubmit}
            role="search"
            className="flex w-full max-w-[512px] items-center rounded-full border border-border bg-surface pl-4 pr-1.5 py-1.5 shadow-[0_2px_10px_rgba(20,45,48,0.04)] transition-all focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What do you want to learn today?"
              aria-label="What do you want to learn today?"
              className="font-editorial-mono h-[37px] w-full bg-transparent px-2 text-[14px] text-ink placeholder:text-ink-muted/80 focus:outline-none"
            />
            <button
              type="submit"
              className="font-editorial-mono flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand px-4 text-[14px] font-semibold tracking-[0.1px] text-brand-foreground transition-colors hover:bg-brand-hover cursor-pointer"
            >
              <Search className="size-4" />
              <span>Search</span>
            </button>
          </form>

          {/* Trust Metrics Row */}
          <div className="font-editorial-mono flex flex-wrap items-center gap-6 pt-2 text-[14px] leading-[21px] text-ink-muted">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-[18px] text-brand shrink-0" />
              <span>Lifetime course access</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="size-[18px] fill-amber-500 text-amber-500 shrink-0" />
              <span>{displayRating} average rating</span>
            </div>
          </div>
        </div>

        {/* Right Column: Sunlit Studio Workspace Photo + Floating Weekly Pick */}
        <div className="relative pb-7 lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border border-border bg-soft shadow-[0_12px_36px_rgba(20,45,48,0.08)]">
            <Image
              src="/images/home-hero-studio.jpg"
              alt="Sunlit oak wooden desk with open laptop, sketchbook, ceramic mug, and potted plant"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>

          {/* Floating Editorial Weekly Pick Card */}
          <Link
            href={pickHref}
            className="group absolute bottom-0 left-4 right-4 sm:left-6 sm:right-auto sm:w-[320px] flex items-center gap-4 rounded-[16px] border border-border bg-surface/95 p-4 shadow-[0_10px_28px_rgba(20,45,48,0.12)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-brand"
          >
            <div className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
              <BookMarked className="size-[18px]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-editorial-mono text-[12px] leading-[16px] tracking-[0.2px] text-brand-cyan font-semibold">
                Weekly Pick
              </p>
              <p className="font-editorial-mono truncate text-[15.5px] font-semibold leading-[22px] text-ink transition-colors group-hover:text-brand">
                {pickTitle}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
