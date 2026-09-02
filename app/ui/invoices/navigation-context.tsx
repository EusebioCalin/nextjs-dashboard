"use client";
import { createContext, useContext, useTransition, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

interface InvoicesNavigationContextType {
  isPending: boolean;
  updateParams: (newParams: Record<string, string | null>) => void;
}

const InvoicesNavigationContext =
  createContext<InvoicesNavigationContextType | null>(null);

export function InvoicesNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const { replace } = useRouter();

  const updateParams = (newParams: Record<string, string | null>) => {
    // 🟢 Read live search params from window.location inside the action handler
    const currentSearch =
      typeof window !== "undefined" ? window.location.search : "";
    const params = new URLSearchParams(currentSearch);
    // const params = new URLSearchParams(searchParams);

    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    startTransition(() => {
      replace(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <InvoicesNavigationContext.Provider value={{ isPending, updateParams }}>
      {children}
    </InvoicesNavigationContext.Provider>
  );
}

export function useInvoicesNavigation() {
  const context = useContext(InvoicesNavigationContext);
  if (!context) {
    throw new Error(
      "useInvoicesNavigation must be used within an InvoicesNavigationProvider",
    );
  }
  return context;
}
