"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";

export default function BookingCancelPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-[#dc2626]/10 mb-6">
          <XCircle className="h-8 w-8 text-[#dc2626]" />
        </div>
        <h1 className="font-heading text-3xl font-bold mb-3">Payment Cancelled</h1>
        <p className="text-[#060606]/60 mb-8">
          Your payment was not completed. No charges were made. You can try again anytime.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/properties">
            <button className="btn-filled">Browse Properties</button>
          </Link>
          <Link href="/bookings">
            <button className="btn-outlined">My Bookings</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
