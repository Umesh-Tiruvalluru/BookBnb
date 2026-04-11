import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login — CozyStay",
  description: "Sign in to your CozyStay account.",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
