"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Video,
  MessageCircle,
  FileText,
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  X,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

const FAQS = [
  {
    id: 1,
    category: "Getting Started",
    question: "How do I enroll in a course?",
    answer:
      "Browse the Course Catalog, open any course you're interested in, and click 'Enroll Now'. Free courses unlock immediately, while paid tracks complete securely via Stripe Checkout with instant access.",
  },
  {
    id: 2,
    category: "Billing & Refunds",
    question: "Can I get a refund if a course isn't right for me?",
    answer:
      "Yes. Mentora offers a 30-day money-back guarantee on eligible paid enrollments. Reach out to support with your order receipt and we'll process it promptly.",
  },
  {
    id: 3,
    category: "Course Access",
    question: "How is my lesson and quiz progress tracked?",
    answer:
      "Your progress syncs automatically as you watch HLS lessons and complete chapter quizzes. You can resume right where you left off from My Learning or your Account Profile.",
  },
  {
    id: 4,
    category: "Certificates",
    question: "Do I receive a verifiable certificate after completing a course?",
    answer:
      "Yes! Completing 100% of lessons and graded assessments unlocks a downloadable PDF certificate with a unique verification ID, QR code, and one-click Add to LinkedIn button.",
  },
  {
    id: 5,
    category: "Support",
    question: "How do I ask an instructor a question?",
    answer:
      "Every enrolled course includes a real-time Course Chat room powered by Socket.io where you can message the instructor, share questions with peers, and access pinned lab resources.",
  },
  {
    id: 6,
    category: "Instructors",
    question: "How can I apply to teach on Mentora?",
    answer:
      "Submit an instructor application from the 'Become an Instructor' page. Once approved by our editorial team, you get full access to the Instructor Studio, HLS uploader, and Stripe Connect payouts.",
  },
];

const HELP_CATEGORIES = [
  {
    icon: BookOpen,
    title: "Getting Started",
    description: "Account setup, profile settings, and finding your first track.",
    articles: [
      {
        title: "Creating & Verifying Your Account",
        content:
          "Sign up with your email, verify your address via the confirmation link, and customize your learner profile.",
      },
      {
        title: "Navigating the Course Catalog",
        content:
          "Filter courses by category, difficulty level, price tier, and minimum rating to find the best match.",
      },
      {
        title: "Managing Security & Sessions",
        content:
          "Update your password anytime from Account Profile — changing your password safely invalidates older sessions.",
      },
    ],
  },
  {
    icon: Video,
    title: "Course Access",
    description: "Adaptive HLS player, downloadable labs, and chapter quizzes.",
    articles: [
      {
        title: "Using the Adaptive HLS Video Player",
        content:
          "Adjust playback speed, toggle captions, switch theater mode, and jump directly between chapters.",
      },
      {
        title: "Downloading Course Resources",
        content:
          "Access architecture PDFs, starter repositories, and slides directly from the Resources tab beneath each lesson.",
      },
      {
        title: "Completing Graded Quizzes",
        content:
          "Test your mastery at the end of each chapter and review instant score feedback in your progress tracker.",
      },
    ],
  },
  {
    icon: FileText,
    title: "Certificates",
    description: "Earning, downloading, and verifying your credentials.",
    articles: [
      {
        title: "Earning Your Certificate",
        content:
          "Finish all required video lessons and chapter quizzes to unlock your official Mentora Certificate of Completion.",
      },
      {
        title: "Public QR & Link Verification",
        content:
          "Employers can confirm authenticity immediately via your certificate's unique verification URL or QR code.",
      },
      {
        title: "Adding to LinkedIn",
        content:
          "Use the one-click 'Add to LinkedIn Profile' button on your Certificate Showcase page to pre-fill your credential.",
      },
    ],
  },
  {
    icon: MessageCircle,
    title: "Support & Safety",
    description: "Refunds, reporting issues, and contacting our team.",
    articles: [
      {
        title: "30-Day Refund Policy",
        content:
          "Request a refund within 30 days of purchase if the course does not meet your expectations.",
      },
      {
        title: "Reporting Content or Issues",
        content:
          "Use the Report option inside any lesson or quiz to notify our moderation team immediately.",
      },
      {
        title: "Community & Chat Guidelines",
        content:
          "Keep course rooms constructive, respectful, and focused on collaborative engineering and learning.",
      },
    ],
  },
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col bg-canvas text-ink">

      <main className="flex-1">
        {/* Deep-Teal Editorial Help Hero */}
        <section className="bg-gradient-to-br from-[#092D2C] via-[#0B494E] to-[#087F79] text-white">
          <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-[#66D9C6]/30 bg-[#66D9C6]/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#66D9C6]">
              <HelpCircle className="size-3.5" />
              Help Center & FAQ
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              How can we help you today?
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#E0F3EE] sm:text-lg">
              Search frequently asked questions, explore platform guides, or
              reach our support team.
            </p>

            {/* Search Bar */}
            <div className="mx-auto mt-8 max-w-2xl">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#52696D]" />
                <input
                  type="text"
                  placeholder="Search FAQs (e.g. certificates, refunds, enroll, chat)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-14 w-full rounded-[14px] border border-white/20 bg-white pl-12 pr-11 text-sm text-[#142D30] placeholder:text-[#52696D] shadow-lg focus:outline-none focus:ring-2 focus:ring-[#66D9C6]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#52696D] hover:text-[#142D30]"
                    aria-label="Clear search"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          {/* Browse by Category */}
          <section className="mb-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  DOCUMENTATION GUIDES
                </p>
                <h2 className="text-2xl font-semibold text-ink sm:text-3xl">
                  Browse by Topic
                </h2>
              </div>
            </div>

            {!selectedCategory ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                {HELP_CATEGORIES.map((category) => {
                  const Icon = category.icon;
                  return (
                    <button
                      type="button"
                      key={category.title}
                      onClick={() => setSelectedCategory(category)}
                      className="group flex cursor-pointer flex-col rounded-[20px] border border-border bg-surface p-6 text-left transition-all hover:border-brand/50 hover:shadow-[0_10px_28px_rgba(20,45,48,0.07)]"
                    >
                      <div className="mb-4 flex size-11 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
                        <Icon className="size-5" />
                      </div>
                      <h3 className="mb-1.5 text-base font-semibold text-ink group-hover:text-brand">
                        {category.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {category.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                        Read {category.articles.length} guides
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[20px] border border-border bg-surface p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-border pb-5">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(null)}
                      className="flex size-10 cursor-pointer items-center justify-center rounded-[12px] border border-border bg-soft text-ink transition-colors hover:border-brand/50"
                      aria-label="Back to categories"
                    >
                      <ArrowLeft className="size-4" />
                    </button>
                    <div>
                      <h3 className="text-xl font-semibold text-ink">
                        {selectedCategory.title}
                      </h3>
                      <p className="text-sm text-ink-muted">
                        {selectedCategory.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted hover:bg-soft hover:text-ink"
                    aria-label="Close topic"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {selectedCategory.articles.map((article) => (
                    <div
                      key={article.title}
                      className="rounded-[16px] border border-border bg-soft p-5"
                    >
                      <h4 className="mb-2 text-base font-semibold text-ink">
                        {article.title}
                      </h4>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {article.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Frequently Asked Questions */}
          <section className="mb-16">
            <div className="mb-6">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                COMMON QUESTIONS
              </p>
              <h2 className="text-2xl font-semibold text-ink sm:text-3xl">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-border bg-surface">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq) => {
                  const isOpen = expandedFaq === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="border-b border-border last:border-b-0"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(faq.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-soft/70"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                            {faq.category}
                          </span>
                          <span className="text-base font-semibold text-ink">
                            {faq.question}
                          </span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="size-5 shrink-0 text-brand" />
                        ) : (
                          <ChevronDown className="size-5 shrink-0 text-ink-muted" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 text-sm leading-relaxed text-ink-muted">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="px-6 py-10 text-center text-sm text-ink-muted">
                  No FAQs matched &ldquo;{searchQuery}&rdquo;. Try another
                  keyword or browse a topic above.
                </div>
              )}
            </div>
          </section>

          {/* Still Need Help Banner */}
          <section className="rounded-[24px] border border-border bg-surface p-8 text-center sm:p-10">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-[14px] bg-brand-tint text-brand">
              <MessageCircle className="size-6" />
            </div>
            <h2 className="mb-2 text-2xl font-semibold text-ink">
              Still have a question?
            </h2>
            <p className="mx-auto mb-6 max-w-lg text-sm leading-relaxed text-ink-muted">
              Learn more about our platform or jump straight into your enrolled
              courses and live instructor rooms.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/about"
                className="inline-flex h-11 items-center rounded-[12px] border border-border bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                About Mentora
              </Link>
              <Link
                href="/courses"
                className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
              >
                Explore Courses
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </section>
        </div>
      </main>

    </div>
  );
}
