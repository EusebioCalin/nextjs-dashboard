import Pagination from "@/app/ui/invoices/pagination";
import Search, { SearchBarSkeletion } from "@/app/ui/search";
import { CreateInvoice } from "@/app/ui/invoices/buttons";
import { lusitana } from "@/app/ui/fonts";
import { InvoicesTableSkeleton } from "@/app/ui/skeletons";
import { Suspense } from "react";
import { fetchFilteredInvoices, fetchInvoicesPagesCount } from "@/app/lib/data";
import { Metadata } from "next";
import SortProducts from "@/app/ui/invoices/sort-products";
import { OptimisticInvoicesTable } from "@/app/ui/invoices/optimistic-table";
import { ExportInvoicesButton } from "@/app/ui/invoices/export-button";

export const metadata: Metadata = {
  title: "Invoices",
};

export default async function Page(props: {
  searchParams: { query?: string; page?: string; sort?: string };
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const sort = searchParams?.sort || "";
  const currentPage = Number(searchParams?.page) || 1;
  const totalPages = await fetchInvoicesPagesCount(query);

  const invoices = await fetchFilteredInvoices(
    query || "",
    currentPage,
    sort || "",
  );

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl`}>Invoices</h1>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        <Suspense fallback={<SearchBarSkeletion />}>
          <Search placeholder="Search invoices..." />
        </Suspense>
        <CreateInvoice />
        <ExportInvoicesButton />
      </div>
      <Suspense
        // key={query + currentPage + sort}
        fallback={<InvoicesTableSkeleton />}
      >
        <div className="bg-white/50 rounded-md shadow-sm p-4">
          <SortProducts />
        </div>
        <OptimisticInvoicesTable invoices={invoices} />
      </Suspense>

      <div className="mt-5 flex w-full justify-center">
        {/* <Suspense fallback={<div>Loading...</div>}>
          {/* <Pagination totalPages={totalPages} /> 
        </Suspense> */}
      </div>
    </div>
  );
}
