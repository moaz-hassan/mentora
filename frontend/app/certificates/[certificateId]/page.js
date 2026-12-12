"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  Download,
  ArrowLeft,
  CheckCircle2,
  Share2,
  ExternalLink,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  getCertificateById,
  getDownloadUrl,
} from "@/lib/apiCalls/certificates/certificate.service";

export default function CertificatePage({ params }) {
  const { certificateId } = use(params);
  const router = useRouter();
  const [certificate, setCertificate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const response = await getCertificateById(certificateId);
        if (response.success) {
          setCertificate(response.data);
        } else {
          setError(response.message || "Failed to load certificate");
        }
      } catch (err) {
        setError("An error occurred while loading the certificate");
        console.error("Certificate fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (certificateId) {
      fetchCertificate();
    }
  }, [certificateId]);

  const handleDownload = async () => {
    try {
      const response = await getDownloadUrl(certificateId);
      if (response.success && response.downloadUrl) {
        const link = document.createElement("a");
        link.href = response.downloadUrl;
        link.download = `mentora-certificate-${certificateId}.pdf`;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Certificate PDF download started!");
      } else {
        toast.error(response.message || "Failed to get download URL");
      }
    } catch (err) {
      toast.error("An error occurred while downloading");
      console.error("Download error:", err);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Public verification link copied to clipboard!");
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const handleAddToLinkedIn = () => {
    const issueDate = certificate?.completion_date
      ? new Date(certificate.completion_date)
      : new Date();
    const url = new URL("https://www.linkedin.com/profile/add");
    url.searchParams.set("startTask", "CERTIFICATION_NAME");
    url.searchParams.set("name", courseTitle);
    url.searchParams.set("organizationName", "Mentora");
    url.searchParams.set("issueYear", String(issueDate.getFullYear()));
    url.searchParams.set("issueMonth", String(issueDate.getMonth() + 1));
    url.searchParams.set("certId", certCode);
    url.searchParams.set("certUrl", window.location.href);
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-8 h-6 w-36 bg-soft" />
          <div className="flex flex-col gap-8 lg:flex-row">
            <Skeleton className="h-[540px] flex-1 rounded-[28px] bg-soft" />
            <Skeleton className="h-[420px] w-full rounded-[20px] bg-soft lg:w-[390px]" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="max-w-md rounded-[20px] border border-border bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
            <Award className="size-7" />
          </div>
          <h2 className="mb-2 text-xl font-semibold text-ink">
            Certificate Not Found
          </h2>
          <p className="mb-6 text-sm text-ink-muted">{error}</p>
          <button
            onClick={() => router.push("/enrollments")}
            className="rounded-[12px] bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
          >
            Back to My Learning
          </button>
        </div>
      </div>
    );
  }

  const student = certificate?.student;
  const course = certificate?.Course;
  const instructor = course?.Instructor;
  const metadata = certificate?.metadata || {};

  const studentName =
    metadata.studentName ||
    `${student?.first_name || ""} ${student?.last_name || ""}`.trim() ||
    "Mentora Learner";
  const courseTitle = metadata.courseTitle || course?.title || "Mentora Course";
  const instructorName =
    metadata.instructorName ||
    (instructor
      ? `${instructor.first_name || ""} ${instructor.last_name || ""}`.trim()
      : "Mentora Instructor");
  const certCode =
    metadata.certificateCode ||
    certificate?.certificate_code ||
    certificate?.id?.slice(0, 18) ||
    "MNT-VERIFIED";
  const issueYear = certificate?.completion_date
    ? new Date(certificate.completion_date).getFullYear()
    : new Date().getFullYear();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Bar */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => router.back()}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-4" />
            <span>Back</span>
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
            <ShieldCheck className="size-3.5" />
            Mentora Credential Verification
          </span>
        </div>
      </div>

      {/* Main Split Showcase */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col items-start gap-8 lg:flex-row">
          {/* Left: Printable Mentora v2 Double-Border Certificate */}
          <section className="w-full flex-1 rounded-[28px] border-2 border-brand bg-surface p-3.5 shadow-[0_12px_32px_rgba(20,45,48,0.10)] sm:p-5">
            <div className="flex min-h-[520px] flex-col justify-between rounded-[20px] border border-border bg-canvas p-6 sm:p-11">
              {/* Top Brand + Verified Pill */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-[9px] bg-brand text-white dark:text-[#092D2C]">
                    <span className="text-sm font-bold tracking-tight">m⌁</span>
                  </div>
                  <span className="text-lg font-bold tracking-tight text-ink">
                    Mentora
                  </span>
                </div>
                <span className="rounded-full bg-brand-tint px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-brand">
                  Official Verified Credential
                </span>
              </div>

              {/* Center Certificate Copy */}
              <div className="my-10 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Certificate of Completion
                </p>
                <p className="text-sm text-ink-muted">This certifies that</p>
                <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                  {studentName}
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
                  has successfully completed all lessons, hands-on architecture
                  labs, and graded assessments for
                </p>
                <h2 className="pt-1 text-2xl font-semibold leading-snug text-brand sm:text-3xl">
                  {courseTitle}
                </h2>
              </div>

              {/* Footer Signatures + Official Seal */}
              <div className="flex flex-wrap items-end justify-between gap-6 border-t border-border pt-6">
                <div>
                  <p className="text-base font-semibold text-ink">
                    {instructorName}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Lead Instructor · Mentora
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-ink">
                    Issued {formatDate(certificate?.completion_date || certificate?.issued_at)}
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    ID: {certCode}
                  </p>
                </div>

                <div className="flex size-[72px] flex-col items-center justify-center rounded-full bg-brand text-white shadow-md dark:text-[#092D2C]">
                  <CheckCircle2 className="size-6" />
                  <span className="text-[11px] font-bold">{issueYear}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Right: Verification & Share Panel */}
          <aside className="w-full shrink-0 space-y-6 lg:w-[390px]">
            <div className="rounded-[20px] border border-border bg-surface p-6 shadow-[0_4px_16px_rgba(20,45,48,0.05)]">
              {/* Verified Status Banner */}
              <div className="mb-5 flex items-center gap-3 rounded-[12px] bg-brand-tint px-4 py-3">
                <CheckCircle2 className="size-5 shrink-0 text-brand" />
                <div>
                  <p className="text-sm font-semibold text-brand">
                    Credential Verified
                  </p>
                  <p className="text-xs text-ink-muted">
                    Issued & verified by Mentora LMS
                  </p>
                </div>
              </div>

              {/* QR Verification Card */}
              <div className="mb-5 flex items-center gap-4 rounded-[12px] bg-soft p-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-[10px] bg-white p-1.5 shadow-xs">
                  <svg
                    width="52"
                    height="52"
                    viewBox="0 0 68 68"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Verification QR"
                  >
                    <rect
                      x="6"
                      y="6"
                      width="18"
                      height="18"
                      rx="2"
                      stroke="#142D30"
                      strokeWidth="3.5"
                    />
                    <rect x="11" y="11" width="8" height="8" fill="#087F79" />
                    <rect
                      x="44"
                      y="6"
                      width="18"
                      height="18"
                      rx="2"
                      stroke="#142D30"
                      strokeWidth="3.5"
                    />
                    <rect x="49" y="11" width="8" height="8" fill="#087F79" />
                    <rect
                      x="6"
                      y="44"
                      width="18"
                      height="18"
                      rx="2"
                      stroke="#142D30"
                      strokeWidth="3.5"
                    />
                    <rect x="11" y="49" width="8" height="8" fill="#087F79" />
                    <rect x="31" y="10" width="6" height="6" fill="#142D30" />
                    <rect x="31" y="22" width="6" height="14" fill="#142D30" />
                    <rect x="44" y="34" width="8" height="8" fill="#087F79" />
                    <rect x="54" y="46" width="8" height="14" fill="#142D30" />
                    <rect x="34" y="46" width="12" height="6" fill="#142D30" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-ink-muted">Verification ID</p>
                  <p className="truncate font-mono text-sm font-semibold text-ink">
                    {certCode}
                  </p>
                  <p className="text-xs font-medium text-brand">
                    Publicly verifiable credential
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleDownload}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
                >
                  <Download className="size-4" />
                  Download PDF Certificate
                </button>

                <button
                  onClick={handleAddToLinkedIn}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-brand-tint px-4 text-sm font-semibold text-brand transition-colors hover:bg-soft"
                >
                  <ExternalLink className="size-4" />
                  Add to LinkedIn Profile
                </button>

                <button
                  onClick={handleShare}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
                >
                  <Share2 className="size-4" />
                  Copy Verification URL
                </button>
              </div>
            </div>

            {/* Course & Achievement Summary */}
            <div className="rounded-[20px] border border-border bg-surface p-6">
              <div className="mb-4 flex items-center gap-2">
                <BookOpen className="size-4 text-brand" />
                <h3 className="text-sm font-semibold text-ink">
                  Credential Summary
                </h3>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Holder</span>
                  <span className="font-semibold text-ink">{studentName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Completion</span>
                  <span className="font-semibold text-brand">100% Completed</span>
                </div>
                {metadata.totalLessons > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Lessons Finished</span>
                    <span className="font-semibold text-ink">
                      {metadata.totalLessons} lessons
                    </span>
                  </div>
                )}
                {metadata.totalQuizzes > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Quizzes Passed</span>
                    <span className="font-semibold text-ink">
                      {metadata.totalQuizzes} quizzes
                    </span>
                  </div>
                )}
              </div>

              {course?.id && (
                <Link
                  href={`/courses/${course.id}`}
                  className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  View full course details →
                </Link>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
