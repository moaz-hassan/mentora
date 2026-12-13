"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getCertificateById,
  getDownloadUrl,
} from "@/lib/apiCalls/certificates/certificate.service";

export function useCertificateVerification(certificateId) {
  const router = useRouter();
  const [certificate, setCertificate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!certificateId) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await getCertificateById(certificateId);
        if (cancelled) return;
        if (response?.success) {
          setCertificate(response.data);
        } else {
          setError(response?.message || "Failed to load certificate");
        }
      } catch {
        if (!cancelled) {
          setError("An error occurred while loading the certificate");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [certificateId]);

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

  const handleDownload = useCallback(async () => {
    try {
      const response = await getDownloadUrl(certificateId);
      if (response?.success && response.downloadUrl) {
        const link = document.createElement("a");
        link.href = response.downloadUrl;
        link.download = `mentora-certificate-${certificateId}.pdf`;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Certificate PDF download started!");
      } else {
        toast.error(response?.message || "Failed to get download URL");
      }
    } catch {
      toast.error("An error occurred while downloading");
    }
  }, [certificateId]);

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Public verification link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link");
    }
  }, []);

  const handleAddToLinkedIn = useCallback(() => {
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
  }, [certCode, certificate?.completion_date, courseTitle]);

  return {
    certificate,
    isLoading,
    error,
    student,
    course,
    instructor,
    metadata,
    studentName,
    courseTitle,
    instructorName,
    certCode,
    issueYear,
    handleDownload,
    handleShare,
    handleAddToLinkedIn,
    goBack: () => router.back(),
    goBackToLearning: () => router.push("/enrollments"),
  };
}
