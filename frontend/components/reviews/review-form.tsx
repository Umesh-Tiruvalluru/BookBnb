"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { StarRating } from "./star-rating";
import { reviewsApi } from "@/lib/api-client";
import { toast } from "sonner";

const reviewSchema = z.object({
  comment: z.string().min(1, "Please write a comment"),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  bookingId: string;
  onSuccess: () => void;
}

export function ReviewForm({ bookingId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
  });

  const onSubmit = async (data: ReviewFormData) => {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }
    setError("");
    try {
      await reviewsApi.create({
        booking_id: bookingId,
        rating,
        comment: data.comment,
      });
      toast.success("Review submitted!");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit review");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-[#dc2626]/5 text-[#dc2626] px-4 py-3 text-sm border-l-2 border-[#dc2626]">
          {error}
        </div>
      )}
      <div>
        <label className="section-label block mb-2">Rating</label>
        <StarRating rating={rating} onRate={setRating} size="lg" interactive />
      </div>
      <div>
        <label className="section-label block mb-2">Your Review</label>
        <textarea
          placeholder="Share your experience..."
          rows={4}
          className="w-full border border-[#060606]/10 px-4 py-3 text-sm focus:border-[#25be5f] focus:outline-none transition-colors resize-none"
          {...register("comment")}
        />
        {errors.comment && (
          <p className="text-sm text-[#dc2626] mt-1">{errors.comment.message}</p>
        )}
      </div>
      <button type="submit" className="btn-filled" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
