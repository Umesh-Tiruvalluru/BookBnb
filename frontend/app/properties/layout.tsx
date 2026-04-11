import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Properties — CozyStay",
  description:
    "Browse unique vacation rentals and find your perfect stay with CozyStay.",
};

export default function PropertiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
