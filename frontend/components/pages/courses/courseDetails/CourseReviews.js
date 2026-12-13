"use client";

import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import ReviewCard from "@/components/common/ReviewCard";
import RatingModal from "@/components/modals/RatingModal";
import { useCourseReviews } from "@/hooks/course/useCourseDetailSections";

export default function CourseReviews({ course, isEnrolled }) {
  const {
    reviews,
    reviewsLoading,
    showAllReviews,
    toggleShowAllReviews,
    showRatingModal,
    openRatingModal,
    closeRatingModal,
    handleRatingSuccess,
  } = useCourseReviews(course.id);

  return (
    <div
      id="reviews"
      className="bg-white dark:bg-neutral-900 rounded-xl border border-gray-200 dark:border-neutral-800 shadow-sm p-6 lg:p-8"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Student Feedback</h2>
        {isEnrolled && (
          <Button
            variant="outline"
            size="sm"
            onClick={openRatingModal}
          >
            Write a Review
          </Button>
        )}
      </div>

      {}
      {reviews.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-8 mb-8">
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-5xl font-bold text-foreground">
              {course.average_rating}
            </span>
            <div className="flex my-2 text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(course.average_rating)
                      ? "fill-current"
                      : "text-muted fill-muted"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Course Rating
            </span>
          </div>
          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = reviews.filter((r) => r.rating === stars).length;
              const pct = reviews.length ? (count / reviews.length) * 100 : 0;
              return (
                <div key={stars} className="flex items-center gap-3 text-xs">
                  <div className="w-[100px] h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                  <div className="flex text-yellow-400 w-16">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < stars ? "fill-current" : "text-transparent"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-muted-foreground">{pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {}
      <div className="space-y-6">
        {reviewsLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No reviews yet.</p>
        ) : (
          (showAllReviews ? reviews : reviews.slice(0, 3)).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))
        )}
      </div>

      {reviews.length > 3 && (
        <Button
          variant="ghost"
          className="w-full mt-4 text-primary hover:text-primary/80"
          onClick={toggleShowAllReviews}
        >
          {showAllReviews ? "Show Less" : "See More Reviews"}
        </Button>
      )}

      <RatingModal
        isOpen={showRatingModal}
        onClose={closeRatingModal}
        courseId={course.id}
        courseName={course.title}
        onSubmitSuccess={handleRatingSuccess}
      />
    </div>
  );
}
