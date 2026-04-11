"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { bookingsApi, type Booking } from "@/lib/api-client";
import { Calendar, MapPin, DollarSign, XCircle, Eye } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { toast } from "sonner";

function getStatusStyle(status: string) {
  switch (status) {
    case "booked": return "bg-[#25be5f]/10 text-[#25be5f] border-[#25be5f]/20";
    case "pending": return "bg-yellow-50 text-yellow-700 border-yellow-200";
    case "cancelled": return "bg-[#dc2626]/5 text-[#dc2626] border-[#dc2626]/20";
    default: return "bg-[#ebebeb] text-[#060606]/60 border-[#060606]/10";
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = async () => {
    try {
      const response = await bookingsApi.getAll();
      setBookings(response.data || []);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (id: string) => { setSelectedId(id); setShowModal(true); setCancelError(null); };
  const closeModal = () => { setShowModal(false); setSelectedId(null); setCancelError(null); };

  const confirmCancel = async () => {
    if (!selectedId) return;
    setCancelingId(selectedId);
    setCancelError(null);
    try {
      await bookingsApi.cancel(selectedId);
      await loadBookings();
      closeModal();
      toast.success("Booking cancelled. Refund is being processed.");
    } catch {
      setCancelError("Failed to cancel booking. Please try again.");
      toast.error("Failed to cancel booking");
    } finally {
      setCancelingId(null);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    if (showModal) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [showModal]);

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <p className="section-label mb-3">My Bookings</p>
          <h1 className="font-heading text-4xl font-bold">Your Reservations</h1>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse border-b border-[#060606]/10 pb-6">
                <div className="flex justify-between">
                  <div className="space-y-2">
                    <div className="h-5 w-48 bg-[#ebebeb]" />
                    <div className="h-4 w-32 bg-[#ebebeb]" />
                  </div>
                  <div className="h-6 w-20 bg-[#ebebeb]" />
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="h-12 w-12 text-[#060606]/20 mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold mb-2">No bookings yet</h3>
            <p className="text-[#060606]/40 mb-6">Start exploring our collection of unique properties.</p>
            <Link href="/properties"><button className="btn-filled">Browse Properties</button></Link>
          </div>
        ) : (
          <div className="space-y-0">
            {bookings.map((booking) => (
              <div key={booking.id} className="border-b border-[#060606]/10 py-6 first:pt-0">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-heading text-lg font-semibold">
                        {booking.Property?.title || "Untitled Property"}
                      </h3>
                      <span className={`px-2 py-0.5 text-xs font-medium border ${getStatusStyle(booking.status)}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-[#060606]/50 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {booking.Property?.location || "Unknown"}
                    </p>
                    <div className="flex items-center gap-6 mt-2 text-sm text-[#060606]/60">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {formatDate(booking.start_date)} — {formatDate(booking.end_date)}
                      </span>
                      <span className="flex items-center gap-1 font-medium text-[#060606]">
                        <DollarSign className="h-3.5 w-3.5" /> {booking.total_price}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link href={`/bookings/${booking.id}`}>
                      <button className="btn-outlined !py-2 !px-4 !text-[0.65rem] flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" /> Details
                      </button>
                    </Link>
                    {booking.status === "booked" && (
                      <button
                        className="btn-danger !py-2 !px-4 !text-[0.65rem] flex items-center gap-1.5"
                        onClick={() => openModal(booking.id)}
                        disabled={cancelingId === booking.id}
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showModal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={closeModal} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-8 z-50 max-w-md w-full mx-4" role="dialog" aria-modal="true">
            <h3 className="font-heading text-xl font-bold mb-2">Cancel Booking?</h3>
            <p className="text-sm text-[#060606]/50 mb-6">
              This will process a full refund via Stripe. This action cannot be undone.
            </p>
            {cancelError && (
              <div className="bg-[#dc2626]/5 text-[#dc2626] px-4 py-3 text-sm border-l-2 border-[#dc2626] mb-4">
                {cancelError}
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button className="btn-outlined" onClick={closeModal} disabled={!!cancelingId}>
                Keep Booking
              </button>
              <button className="btn-danger" onClick={confirmCancel} disabled={!!cancelingId}>
                {cancelingId ? "Canceling..." : "Yes, Cancel & Refund"}
              </button>
            </div>
          </div>
        </>
      )}
    </ProtectedRoute>
  );
}
