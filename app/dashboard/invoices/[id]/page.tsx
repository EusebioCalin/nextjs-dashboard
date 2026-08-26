// app/dashboard/invoices/[id]/page.tsx
import { fetchInvoiceById } from "@/app/lib/data";
import Link from "next/link";
import { Suspense } from "react";

async function FetchInvoiceDetails({ id }: { id: string }) {
  const invoice = await fetchInvoiceById(id);
  // Simulate database delay
  await new Promise((resolve) => setTimeout(resolve, 4500));

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Invoice #{invoice.id}
          </h2>
          <p className="text-sm text-gray-500">
            Status:
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              {invoice.status}
            </span>
          </p>
        </div>
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
          ${invoice.amount.toFixed(2)}
        </span>
      </div>
      <p className="mt-4 text-sm text-gray-600">
        Services rendered for full-stack Next.js dashboard architecture and
        authentication setup.
      </p>
    </div>
  );
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* ViewTransition wraps the title to morph it from the previous screen */}
      <Link href="/dashboard/invoices" className="text-sm text-blue-500">
        &larr; Back to Invoices
      </Link>
      <h1 className="text-2xl font-bold">Invoice Summary</h1>

      {/* Suspense handles the async data load */}
      <Suspense fallback={<InvoiceSkeleton />}>
        <FetchInvoiceDetails id={id} />
      </Suspense>
    </div>
  );
}

function InvoiceSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-gray-50 p-6 space-y-4">
      <div className="h-6 w-1/3 bg-gray-200 rounded" />
      <div className="h-4 w-1/4 bg-gray-200 rounded" />
      <div className="h-16 w-full bg-gray-200 rounded" />
    </div>
  );
}
