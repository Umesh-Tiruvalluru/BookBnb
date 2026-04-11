"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      toastOptions={{
        className: "!rounded-none !border !border-[#060606]/10 !text-sm",
        style: {
          fontFamily: "var(--font-inter), system-ui, sans-serif",
        },
      }}
    />
  );
}
