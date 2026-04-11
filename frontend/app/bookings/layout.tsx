import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Bookings — CozyStay",
  description: "View and manage your CozyStay reservations.",
};

export default function BookingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
