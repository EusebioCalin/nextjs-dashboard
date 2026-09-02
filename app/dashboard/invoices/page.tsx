import Pagination from "@/app/ui/invoices/pagination";
import Search, { SearchBarSkeletion } from "@/app/ui/search";
import Table from "@/app/ui/invoices/table";
import { CreateInvoice } from "@/app/ui/invoices/buttons";
import { lusitana } from "@/app/ui/fonts";
import { InvoicesTableSkeleton, PaginationSkeleton } from "@/app/ui/skeletons";
import { Suspense } from "react";
import { Metadata } from "next";
import SortProducts from "@/app/ui/invoices/sort-products";
import { ExportInvoicesButton } from "@/app/ui/invoices/export-button";
import { fetchInvoicesPagesCount } from "@/app/lib/data";

export const metadata: Metadata = {
  title: "Invoices",
};

export default async function Page(props: {
  searchParams: Promise<{ query?: string; page?: string; sort?: string }>;
}) {
  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl`}>Invoices</h1>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        <Suspense fallback={<SearchBarSkeletion />}>
          <Search />
        </Suspense>
        <CreateInvoice />
        <ExportInvoicesButton />
      </div>
      <Suspense
        // key={query + currentPage + sort}
        fallback={<InvoicesTableSkeleton />}
      >
        <div className="space-y-4 w-full">
          <div className="bg-white/50 rounded-md shadow-sm p-4">
            <Table searchParams={props.searchParams} />
          </div>

          <div className="bg-white/50 rounded-md shadow-sm p-4">
            <SortProducts />
          </div>
        </div>
      </Suspense>

      <div className="mt-5 flex w-full justify-center">
        <Suspense fallback={<PaginationSkeleton />}>
          <PaginationWrapper searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

// 🟢 Server Async Component: Runs DB fetch, renders Client Component
export async function PaginationWrapper(props: {
  searchParams: Promise<{ query?: string; page?: string; sort?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";

  // Async DB call execution inside Suspense
  const totalPages = await fetchInvoicesPagesCount(query);

  // Passes server data into the Client Component
  return <Pagination totalPages={totalPages} />;
}
