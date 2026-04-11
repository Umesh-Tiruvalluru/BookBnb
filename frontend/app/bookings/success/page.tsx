"use client";

import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function BookingSuccessPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#25be5f]/10 mb-6">
            <CheckCircle className="h-8 w-8 text-[#25be5f]" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-3">Payment Successful</h1>
          <p className="text-[#060606]/60 mb-8">
            Your booking has been confirmed. You will receive a confirmation email shortly.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/bookings">
              <button className="btn-filled">View My Bookings</button>
            </Link>
            <Link href="/properties">
              <button className="btn-outlined">Browse More</button>
            </Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
