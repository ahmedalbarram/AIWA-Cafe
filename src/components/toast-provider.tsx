"use client";

import { Toaster } from "sonner";

export function ToastProvider({ dir }: { dir: "ltr" | "rtl" }) {
  return (
    <Toaster
      position="bottom-center"
      dir={dir}
      toastOptions={{
        style: {
          background: "#111111",
          color: "#fff5e4",
          border: "1px solid rgba(255, 196, 0, 0.45)",
          borderRadius: "16px",
          fontWeight: 600,
        },
      }}
    />
  );
}
