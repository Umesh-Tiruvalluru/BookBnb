"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-heading text-5xl font-bold text-[#dc2626] mb-4">Oops</h1>
        <p className="section-label mb-3">Something Went Wrong</p>
        <p className="text-[#060606]/50 max-w-md mb-8">
          An unexpected error occurred. Please try again.
        </p>
        <button onClick={reset} className="btn-filled">
          Try Again
        </button>
      </div>
    </div>
  );
}
