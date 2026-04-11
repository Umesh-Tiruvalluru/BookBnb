import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up — CozyStay",
  description: "Create your CozyStay account and start booking.",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
