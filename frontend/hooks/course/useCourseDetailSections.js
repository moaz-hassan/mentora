"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { getCourseReviews } from "@/lib/apiCalls/reviews/getCourseReviews";
import getInstructorStats from "@/lib/apiCalls/instructor/getInstructorStats";

export function useCourseReviews(courseId) {
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const fetchedCourseId = useRef(null);

  const fetchReviews = useCallback(async () => {
    if (!courseId) return;
    try {
      setReviewsLoading(true);
      const response = await getCourseReviews(courseId);
      if (response?.success) {
        const sorted = (response.data || []).sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setReviews(sorted);
      }
    } catch {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId && courseId !== fetchedCourseId.current) {
      fetchedCourseId.current = courseId;
      fetchReviews();
    }
  }, [courseId, fetchReviews]);

  return {
    reviews,
    reviewsLoading,
    showAllReviews,
    toggleShowAllReviews: () => setShowAllReviews((v) => !v),
    showRatingModal,
    openRatingModal: () => setShowRatingModal(true),
    closeRatingModal: () => setShowRatingModal(false),
    handleRatingSuccess: fetchReviews,
  };
}

export function useInstructorSectionStats(instructorId) {
  const [instructorStats, setInstructorStats] = useState(null);
  const fetchedId = useRef(null);

  useEffect(() => {
    if (!instructorId || instructorId === fetchedId.current) return;
    fetchedId.current = instructorId;
    let cancelled = false;
    (async () => {
      try {
        const response = await getInstructorStats(instructorId);
        if (!cancelled && response?.success) {
          setInstructorStats(response.data);
        }
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [instructorId]);

  return instructorStats;
}
