"use client";

import { useState, useEffect, useCallback } from "react";
import { reviewsApi, type Review, type PropertyRatingSummary } from "@/lib/api-client";
import { RatingSummary } from "./rating-summary";
import { ReviewCard } from "./review-card";

interface ReviewListProps {
  propertyId: string;
  refreshKey?: number;
}

export function ReviewList({ propertyId, refreshKey }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<PropertyRatingSummary>({ average_rating: 0, total_reviews: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await reviewsApi.getPropertyReviews(propertyId);
      setReviews(res.data.reviews || []);
      setSummary(res.data.summary);
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-2">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-[#ebebeb]" />
              <div className="space-y-1">
                <div className="h-4 w-24 bg-[#ebebeb]" />
                <div className="h-3 w-16 bg-[#ebebeb]" />
              </div>
            </div>
            <div className="h-3 w-full bg-[#ebebeb]" />
            <div className="h-3 w-2/3 bg-[#ebebeb]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <RatingSummary summary={summary} />
      {reviews.length > 0 ? (
        <div className="space-y-6">
          {reviews.map((review, i) => (
            <div key={review.id}>
              <ReviewCard review={review} />
              {i < reviews.length - 1 && <hr className="border-t border-[#ebebeb] mt-6" />}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#060606]/40">
          Be the first to review this property!
        </p>
      )}
    </div>
  );
}
