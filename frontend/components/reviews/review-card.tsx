import { StarRating } from "./star-rating";
import type { Review } from "@/lib/api-client";

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const initials =
    (review.first_name?.charAt(0) || "") + (review.last_name?.charAt(0) || "");
  const displayName =
    review.first_name && review.last_name
      ? `${review.first_name} ${review.last_name}`
      : "Guest";

  const date = new Date(review.created_at).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 bg-[#ebebeb] flex items-center justify-center text-sm font-medium text-[#060606]">
          {initials.toUpperCase() || "G"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{displayName}</p>
          <p className="text-xs text-[#060606]/40">{date}</p>
        </div>
      </div>
      <StarRating rating={review.rating} size="sm" />
      {review.comment && (
        <p className="text-sm text-[#060606]/60 leading-relaxed">{review.comment}</p>
      )}
    </div>
  );
}
