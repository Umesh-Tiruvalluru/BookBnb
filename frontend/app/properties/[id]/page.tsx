"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";
import {
  CalendarIcon, MapPin, Users, ArrowLeft, Share2,
  CheckCircle, XCircle, ChevronLeft, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

import {
  propertiesApi,
  bookingsApi,
  type PropertyDetail,
  type Booking,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { ReviewList } from "@/components/reviews/review-list";
import { ReviewForm } from "@/components/reviews/review-form";

export default function PropertyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const propertyId = params.id as string;

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState("");

  const [date, setDate] = useState<DateRange | undefined>(undefined);
  const [availability, setAvailability] = useState<boolean | null>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);
  const [userBookings, setUserBookings] = useState<Booking[]>([]);

  const [currentImage, setCurrentImage] = useState(0);

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProperty();
  }, [propertyId]);

  useEffect(() => {
    if (isAuthenticated) {
      bookingsApi.getAll().then((res) => setUserBookings(res.data || [])).catch(() => {});
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (date?.from && date?.to && date.to > date.from) {
      checkAvailability();
    } else {
      setAvailability(null);
    }
  }, [date]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setDatePickerOpen(false);
      }
    };
    if (datePickerOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [datePickerOpen]);

  const loadProperty = async () => {
    try {
      const response = await propertiesApi.getById(propertyId);
      setProperty(response.data);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!date?.from || !date?.to) return;
    setCheckingAvailability(true);
    setError("");
    try {
      const start = date.from.toISOString().split("T")[0];
      const end = date.to.toISOString().split("T")[0];
      const res = await propertiesApi.getAvailability(propertyId, start, end);
      setAvailability(res.data.available);
      if (!res.data.available) {
        setError("Property is not available for the selected dates");
      }
    } catch {
      setAvailability(null);
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!date?.from || !date?.to) {
      setError("Please select both check-in and check-out dates");
      return;
    }

    if (availability === false) {
      setError("Property is not available for the selected dates");
      return;
    }

    setIsBooking(true);
    try {
      const start_date = date.from.toISOString().split("T")[0];
      const end_date = date.to.toISOString().split("T")[0];

      const response = await bookingsApi.create({
        property_id: propertyId,
        start_date,
        end_date,
      });

      window.location.href = response.data.checkout_url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Booking failed";
      setError(msg);
      toast.error(msg);
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-4 w-16 bg-[#ebebeb] mb-8 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <div className="w-full h-96 bg-[#ebebeb] animate-pulse" />
            <div className="space-y-4 animate-pulse">
              <div className="h-8 w-3/4 bg-[#ebebeb]" />
              <div className="h-4 w-1/3 bg-[#ebebeb]" />
              <div className="h-4 w-full bg-[#ebebeb]" />
              <div className="h-4 w-2/3 bg-[#ebebeb]" />
            </div>
          </div>
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-40 bg-[#ebebeb]" />
            <div className="h-12 w-full bg-[#ebebeb]" />
            <div className="h-12 w-full bg-[#ebebeb]" />
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#060606]/40 mb-4">Property not found</p>
          <button className="btn-outlined" onClick={() => router.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  const nights =
    date?.from && date?.to
      ? Math.ceil(
          (new Date(date.to).getTime() - new Date(date.from).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice = nights * property.price_per_night;
  const images = property.images || [];

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-[#060606]/40 hover:text-[#060606]"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            onClick={async () => {
              const url = window.location.href;
              if (navigator.share) {
                await navigator.share({ title: property?.title, url });
              } else {
                await navigator.clipboard.writeText(url);
                toast.success("Link copied to clipboard");
              }
            }}
            className="inline-flex items-center gap-2 text-sm text-[#060606]/40 hover:text-[#060606]"
          >
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            {images.length === 0 ? (
              <div className="w-full h-96 bg-[#ebebeb] flex items-center justify-center">
                <span className="text-[#060606]/30 text-sm">No images available</span>
              </div>
            ) : images.length === 1 ? (
              <div className="w-full h-96 overflow-hidden">
                <img
                  src={images[0].image_url}
                  alt={images[0].caption || property.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="relative w-full h-96 overflow-hidden group">
                <img
                  src={images[currentImage].image_url}
                  alt={images[currentImage].caption || property.title}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
                <button
                  onClick={() => setCurrentImage((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronLeft className="h-5 w-5 text-[#060606]" />
                </button>
                <button
                  onClick={() => setCurrentImage((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronRight className="h-5 w-5 text-[#060606]" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImage(i)}
                      className={`w-2 h-2 transition-colors ${
                        i === currentImage ? "bg-white" : "bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="section-label mb-3">Property</p>
              <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
                {property.title}
              </h1>
              <p className="text-[#060606]/50 flex items-center gap-1 text-sm">
                <MapPin className="h-4 w-4" /> {property.location}
              </p>
            </div>

            <div>
              <p className="section-label mb-3">About This Property</p>
              <p className="text-[#060606]/60 leading-relaxed">
                {property.description}
              </p>
            </div>

            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-[#ebebeb]/50 p-6">
                <p className="section-label mb-4">What This Place Offers</p>
                <div className="grid grid-cols-2 gap-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity.amenity_id}
                      className="flex items-center gap-3 text-sm"
                    >
                      <span className="text-[#25be5f]">&#10003;</span>
                      <span>{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              <div className="border border-[#060606]/10 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-[#25be5f]" />
                  <p className="section-label !opacity-100">Max Guests</p>
                </div>
                <p className="text-2xl font-bold">{property.max_guests}</p>
              </div>
              <div className="border border-[#060606]/10 p-5">
                <p className="section-label mb-2">Price per Night</p>
                <p className="text-2xl font-bold">${property.price_per_night}</p>
              </div>
            </div>

            <div>
              <p className="section-label mb-3">Guest Reviews</p>
              <ReviewList propertyId={propertyId} refreshKey={reviewRefreshKey} />

              {isAuthenticated && userBookings.some(
                (b) => b.status === "booked" && new Date(b.end_date) < new Date()
              ) && (
                <div className="border-t border-[#060606]/10 pt-8 mt-8">
                  <p className="section-label mb-4">Write a Review</p>
                  <ReviewForm
                    bookingId={
                      userBookings.find(
                        (b) => b.status === "booked" && new Date(b.end_date) < new Date()
                      )!.id
                    }
                    onSuccess={() => setReviewRefreshKey((k) => k + 1)}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-24 h-fit">
            <div className="border border-[#060606]/10 p-6">
              <p className="section-label mb-2">Reserve</p>
              <h3 className="font-heading text-xl font-bold mb-6">Book This Property</h3>

              <form onSubmit={handleBooking} className="space-y-5">
                {error && (
                  <div className="bg-[#dc2626]/5 text-[#dc2626] px-4 py-3 text-sm border-l-2 border-[#dc2626]">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="section-label !opacity-100 flex items-center gap-2">
                    <CalendarIcon className="h-3.5 w-3.5 text-[#25be5f]" />
                    Select Dates
                  </label>
                  <div className="relative" ref={datePickerRef}>
                    <button
                      type="button"
                      onClick={() => setDatePickerOpen(!datePickerOpen)}
                      className="w-full text-left border-b border-[#060606]/20 pb-3 pt-2 text-sm hover:border-[#25be5f] transition-colors flex items-center gap-2"
                    >
                      <CalendarIcon className="h-4 w-4 text-[#060606]/40" />
                      {date?.from ? (
                        date.to ? (
                          <span>
                            {format(date.from, "LLL dd, y")} — {format(date.to, "LLL dd, y")}
                          </span>
                        ) : (
                          <span>{format(date.from, "LLL dd, y")}</span>
                        )
                      ) : (
                        <span className="text-[#060606]/40">Pick a date range</span>
                      )}
                    </button>
                    {datePickerOpen && (
                      <div className="absolute top-full left-0 z-50 mt-2 bg-white border border-[#060606]/10 shadow-lg p-4">
                        <DayPicker
                          mode="range"
                          selected={date}
                          onSelect={setDate}
                          numberOfMonths={2}
                          disabled={(day) => day < new Date()}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {date?.from && date?.to && (
                  <div className="flex items-center gap-2 text-sm">
                    {checkingAvailability ? (
                      <span className="text-[#060606]/40">Checking availability...</span>
                    ) : availability === true ? (
                      <span className="flex items-center gap-1 text-[#25be5f]">
                        <CheckCircle className="h-4 w-4" /> Available
                      </span>
                    ) : availability === false ? (
                      <span className="flex items-center gap-1 text-[#dc2626]">
                        <XCircle className="h-4 w-4" /> Not available
                      </span>
                    ) : null}
                  </div>
                )}

                {nights > 0 && availability !== false && (
                  <div className="bg-[#ebebeb]/50 p-5 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#060606]/50">
                        ${property.price_per_night} x {nights} nights
                      </span>
                      <span className="font-medium">${totalPrice}</span>
                    </div>
                    <div className="border-t border-[#060606]/10 pt-3 flex justify-between items-center">
                      <span className="font-bold">Total</span>
                      <span className="text-2xl font-bold">${totalPrice}</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-filled w-full"
                  disabled={isBooking || !isAuthenticated || availability === false || checkingAvailability}
                >
                  {isBooking
                    ? "Redirecting to payment..."
                    : isAuthenticated
                    ? "Book Now"
                    : "Login to Book"}
                </button>

                {!isAuthenticated && (
                  <p className="text-xs text-center text-[#060606]/40">
                    You need to login to make a booking
                  </p>
                )}

                {isAuthenticated && (
                  <p className="text-xs text-center text-[#060606]/40">
                    You will be redirected to Stripe for secure payment
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
