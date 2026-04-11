import { Star } from "lucide-react";
import type { PropertyRatingSummary } from "@/lib/api-client";

interface RatingSummaryProps {
  summary: PropertyRatingSummary;
}

export function RatingSummary({ summary }: RatingSummaryProps) {
  if (summary.total_reviews === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
      <span className="text-lg font-semibold">{summary.average_rating.toFixed(1)}</span>
      <span className="text-sm text-[#060606]/50">
        ({summary.total_reviews} review{summary.total_reviews !== 1 ? "s" : ""})
      </span>
    </div>
  );
}
