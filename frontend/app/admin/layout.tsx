import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard — CozyStay",
  description: "Manage properties and amenities on CozyStay.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
