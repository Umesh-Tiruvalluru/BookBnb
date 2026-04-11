"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { bookingsApi, type BookingDetail } from "@/lib/api-client";
import { ArrowLeft, Calendar, MapPin, DollarSign } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "booked": return "bg-[#25be5f]/10 text-[#25be5f] border-[#25be5f]/20";
    case "pending": return "bg-yellow-50 text-yellow-700 border-yellow-200";
    case "cancelled": return "bg-[#dc2626]/5 text-[#dc2626] border-[#dc2626]/20";
    default: return "bg-[#ebebeb] text-[#060606]/60 border-[#060606]/10";
  }
}

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await bookingsApi.getById(bookingId);
        setBooking(response.data);
      } catch {
      } finally {
        setIsLoading(false);
      }
    })();
  }, [bookingId]);

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-4 w-16 bg-[#ebebeb]" />
            <div className="h-8 w-56 bg-[#ebebeb]" />
            <div className="h-4 w-36 bg-[#ebebeb]" />
            <div className="h-32 bg-[#ebebeb]" />
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!booking) {
    return (
      <ProtectedRoute>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <p className="text-[#060606]/40 mb-4">Booking not found</p>
            <Link href="/bookings"><button className="btn-outlined">Back to Bookings</button></Link>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const startDate = new Date(booking.start_date);
  const endDate = new Date(booking.end_date);
  const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <ProtectedRoute>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-[#060606]/40 hover:text-[#060606] mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="border border-[#060606]/10 p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
            <div>
              <h1 className="font-heading text-2xl font-bold">
                {booking.Property?.title || "Untitled Property"}
              </h1>
              <p className="text-[#060606]/50 flex items-center gap-1 mt-1 text-sm">
                <MapPin className="h-4 w-4" />
                {booking.Property?.location || "Unknown"}
              </p>
            </div>
            <span className={`px-3 py-1 text-xs font-medium border ${getStatusStyle(booking.status)}`}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-[#25be5f] mt-0.5" />
              <div>
                <p className="section-label mb-1">Check-in</p>
                <p className="font-medium text-sm">{formatDate(booking.start_date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-[#25be5f] mt-0.5" />
              <div>
                <p className="section-label mb-1">Check-out</p>
                <p className="font-medium text-sm">{formatDate(booking.end_date)}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#ebebeb]/50 p-6 mb-8">
            <div className="flex justify-between text-sm mb-3">
              <span className="text-[#060606]/50">{nights} nights</span>
              <span className="font-medium">${booking.total_price}</span>
            </div>
            <div className="border-t border-[#060606]/10 pt-3 flex justify-between items-center">
              <span className="font-bold">Total Paid</span>
              <span className="text-2xl font-bold flex items-center gap-1">
                <DollarSign className="h-5 w-5" />
                {booking.total_price}
              </span>
            </div>
          </div>

          <div className="text-sm text-[#060606]/40">
            <p>Guest: {booking.first_name} {booking.last_name}</p>
            <p className="mt-1">Booking ID: {booking.id}</p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
