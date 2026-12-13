"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { giftCourse } from "@/lib/apiCalls/enrollments/giftCourse.apiCall";
import { createRating } from "@/lib/apiCalls/ratings/createRating.apiCall";
import createReport from "@/lib/apiCalls/reports/createReport.apiCall";

export function useGiftCourseModal({ courseId, onClose }) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!recipientEmail.trim()) {
        toast.error("Please enter recipient's email");
        return;
      }
      setLoading(true);
      try {
        const response = await giftCourse(
          courseId,
          recipientEmail,
          personalMessage
        );
        if (response?.success) {
          toast.success(response.message || "Course gifted successfully!");
          setRecipientEmail("");
          setPersonalMessage("");
          onClose();
        } else {
          toast.error(response?.message || "Failed to gift course");
        }
      } catch {
        toast.error("An error occurred while gifting the course");
      } finally {
        setLoading(false);
      }
    },
    [courseId, onClose, personalMessage, recipientEmail]
  );

  const handleClose = useCallback(() => {
    if (!loading) {
      setRecipientEmail("");
      setPersonalMessage("");
      onClose();
    }
  }, [loading, onClose]);

  return {
    recipientEmail,
    setRecipientEmail,
    personalMessage,
    setPersonalMessage,
    loading,
    handleSubmit,
    handleClose,
  };
}

export function useRatingModal({ courseId, onClose, onSubmitSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const maxChars = 1000;
  const minChars = 10;

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError(null);

      if (rating < 1 || rating > 5) {
        setError("Please select a rating between 1 and 5 stars");
        return;
      }
      if (reviewText.trim().length < minChars) {
        setError(`Review must be at least ${minChars} characters`);
        return;
      }
      if (reviewText.length > maxChars) {
        setError(`Review must be less than ${maxChars} characters`);
        return;
      }

      setSubmitting(true);
      try {
        const response = await createRating({
          courseId,
          rating,
          reviewText: reviewText.trim(),
        });
        if (!response?.success) {
          throw new Error(response?.message || "Failed to submit review");
        }
        toast.success("Review submitted successfully!");
        setRating(0);
        setReviewText("");
        setError(null);
        if (onSubmitSuccess) onSubmitSuccess();
        onClose();
      } catch (err) {
        setError(err?.message || "Failed to submit review");
      } finally {
        setSubmitting(false);
      }
    },
    [courseId, onClose, onSubmitSuccess, rating, reviewText]
  );

  const handleClose = useCallback(() => {
    if (!submitting) onClose();
  }, [onClose, submitting]);

  const handleOpenChange = useCallback(
    (open) => {
      if (!open) handleClose();
    },
    [handleClose]
  );

  const displayRating = hoveredRating || rating;
  const charCount = reviewText.length;
  const isValid =
    rating >= 1 &&
    rating <= 5 &&
    reviewText.trim().length >= minChars &&
    charCount <= maxChars;

  return {
    rating,
    setRating,
    hoveredRating,
    setHoveredRating,
    reviewText,
    setReviewText,
    submitting,
    error,
    maxChars,
    minChars,
    displayRating,
    charCount,
    isValid,
    handleSubmit,
    handleClose,
    handleOpenChange,
  };
}

export function useReportModal({ contentReference, contentType, onClose }) {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!reason) {
      toast.error("Please select a reason for reporting");
      return;
    }
    if (!description.trim()) {
      toast.error("Please provide a description");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await createReport({
        title: reason,
        description,
        contentReference,
        contentType,
      });
      if (response?.success) {
        toast.success(
          "Report submitted successfully. Thank you for your feedback."
        );
        onClose();
        setReason("");
        setDescription("");
      } else {
        toast.error(response?.message || "Failed to submit report");
      }
    } catch (error) {
      toast.error(
        error?.message || "An error occurred while submitting the report"
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [contentReference, contentType, description, onClose, reason]);

  return {
    reason,
    setReason,
    description,
    setDescription,
    isSubmitting,
    handleSubmit,
  };
}
