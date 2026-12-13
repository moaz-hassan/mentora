"use client";

import Link from "next/link";
import { Award, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCertificateButton } from "@/hooks/enrollments/useStudentEnrollments";

export default function CertificateButton({
  courseId,
  completionPercentage,
  className = "",
}) {
  const { isGenerating, isChecking, certificate, handleGenerateCertificate } =
    useCertificateButton({ courseId, completionPercentage });

  if (completionPercentage !== 100) {
    return null;
  }

  if (isChecking) {
    return (
      <span
        className={`inline-flex items-center gap-2 text-sm text-muted-foreground ${className}`}
      >
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading...
      </span>
    );
  }

  if (certificate?.id) {
    return (
      <Link
        href={`/certificates/${certificate.id}`}
        className={`inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 hover:underline transition-colors ${className}`}
      >
        <Award className="h-4 w-4" />
        View Certificate
      </Link>
    );
  }

  return (
    <Button
      onClick={handleGenerateCertificate}
      disabled={isGenerating}
      size="sm"
      className={`gap-2 ${className}`}
    >
      {isGenerating ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Award className="h-4 w-4" />
      )}
      {isGenerating ? "Generating..." : "Get My Certificate"}
    </Button>
  );
}
