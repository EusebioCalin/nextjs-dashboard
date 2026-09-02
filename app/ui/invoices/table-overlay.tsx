"use client";

import { useInvoicesNavigation } from "./navigation-context";
import { ReactNode } from "react";

export function TableOverlay({ children }: { children: ReactNode }) {
  const { isPending } = useInvoicesNavigation();

  return (
    <div className="relative w-full">
      {/* Dimmed Loading Overlay */}
      {isPending && (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-md bg-white/60 backdrop-blur-[1px] transition-all duration-200">
          <div className="flex items-center gap-3 rounded-lg bg-white px-4 py-2 shadow-md border border-gray-100">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            <span className="text-sm font-medium text-gray-600">
              Updating table...
            </span>
          </div>
        </div>
      )}

      {/* Table Content */}
      <div
        className={
          isPending ? "pointer-events-none opacity-60 transition-opacity" : ""
        }
      >
        {children}
      </div>
    </div>
  );
}
