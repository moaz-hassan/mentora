import Link from "next/link";
import { Code2, Palette, Camera } from "lucide-react";

const CURATED_PATHS = [
  {
    key: "dev",
    title: "Full-Stack Web Developer",
    description:
      "HTML, CSS, JavaScript, React, and backend APIs in structured hands-on courses.",
    fallbackMeta: "6 courses · 68 hours",
    matchKeywords: ["dev", "program", "web", "software", "code", "tech", "it"],
    searchFallback: "web development",
    Icon: Code2,
    accentClass: "text-brand",
  },
  {
    key: "design",
    title: "Digital Product Designer",
    description:
      "User research, wireframing, Figma systems, and interactive prototyping.",
    fallbackMeta: "4 courses · 38 hours",
    matchKeywords: ["design", "ui", "ux", "art", "creative"],
    searchFallback: "design",
    Icon: Palette,
    accentClass: "text-brand-cyan",
  },
  {
    key: "photo",
    title: "Visual Storytelling & Photo",
    description:
      "Camera fundamentals, natural lighting, Lightroom editing, and portfolio craft.",
    fallbackMeta: "5 courses · 29 hours",
    matchKeywords: ["photo", "video", "media", "music", "marketing"],
    searchFallback: "photography",
    Icon: Camera,
    accentClass: "text-brand-success",
  },
];

export default function EditorialSkillPaths({ categories = [] }) {
  const enrichedPaths = CURATED_PATHS.map((pathItem) => {
    const matchedCategory = categories.find((cat) => {
      const lower = (cat?.name || "").toLowerCase();
      return pathItem.matchKeywords.some((kw) => lower.includes(kw));
    });

    const liveCount =
      matchedCategory?.courses_count || matchedCategory?.coursesCount || 0;

    const href = matchedCategory?.id
      ? `/courses?categories=${encodeURIComponent(matchedCategory.id)}`
      : `/courses?search=${encodeURIComponent(pathItem.searchFallback)}`;

    const meta =
      liveCount > 0
        ? `${liveCount} ${liveCount === 1 ? "course" : "courses"} · Curated track`
        : pathItem.fallbackMeta;

    return {
      ...pathItem,
      href,
      meta,
    };
  });

  return (
    <section
      id="skill-paths"
      className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-6 py-16"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-editorial-serif text-[32px] font-semibold leading-[42px] tracking-[-0.25px] text-ink sm:text-[36px]">
          Guided skill paths
        </h2>
        <p className="font-editorial-mono text-[14px] leading-[21px] text-ink-muted">
          Step-by-step course bundles curated to take you from beginner to
          confident creator.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {enrichedPaths.map((pathItem) => {
          const Icon = pathItem.Icon;
          return (
            <Link
              key={pathItem.key}
              href={pathItem.href}
              className="group flex flex-col justify-between gap-4 rounded-[20px] border border-border bg-soft p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-surface hover:shadow-[0_10px_28px_rgba(8,127,121,0.09)]"
            >
              <div className="flex flex-col gap-2">
                <Icon
                  className={`size-[26px] ${pathItem.accentClass}`}
                  strokeWidth={2}
                />
                <h3 className="font-editorial-mono text-[18px] font-semibold leading-[24px] text-ink transition-colors group-hover:text-brand">
                  {pathItem.title}
                </h3>
                <p className="font-editorial-mono text-[14px] leading-[21px] text-ink-muted">
                  {pathItem.description}
                </p>
              </div>

              <span
                className={`font-editorial-mono text-[12px] font-semibold leading-[16px] tracking-[0.2px] ${pathItem.accentClass}`}
              >
                {pathItem.meta}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
