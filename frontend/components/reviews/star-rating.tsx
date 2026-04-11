"use client";

import { useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  onRate?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
}

const sizes = { sm: 16, md: 20, lg: 24 };

export function StarRating({ rating, onRate, size = "md", interactive = false }: StarRatingProps) {
  const [hover, setHover] = useState(0);
  const px = sizes[size];

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = interactive ? star <= (hover || rating) : star <= rating;
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            className={interactive ? "cursor-pointer" : "cursor-default"}
            onClick={() => onRate?.(star)}
            onMouseEnter={() => interactive && setHover(star)}
            onMouseLeave={() => interactive && setHover(0)}
          >
            <Star
              width={px}
              height={px}
              className={filled ? "fill-yellow-400 text-yellow-400" : "text-[#060606]/20"}
            />
          </button>
        );
      })}
    </div>
  );
}
