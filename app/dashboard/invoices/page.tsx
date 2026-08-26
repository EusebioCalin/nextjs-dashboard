import Pagination from "@/app/ui/invoices/pagination";
import Search from "@/app/ui/search";
import Table from "@/app/ui/invoices/table";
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
        <Search placeholder="Search invoices..." />
        <CreateInvoice />
        <ExportInvoicesButton />
      </div>
      <Suspense
        // key={query + currentPage + sort}
        fallback={<InvoicesTableSkeleton />}
      >
        <div className="space-y-4 w-full">
          <div className="bg-white/50 rounded-md shadow-sm p-4">
            <Table query={query} currentPage={currentPage} sort={sort} />
          </div>

          <div
            className="w-full border-t border-dashed border-gray-200"
            aria-hidden
          />

          <div className="bg-white/50 rounded-md shadow-sm p-4">
            <SortProducts />
          </div>

          <div
            className="w-full border-t border-dashed border-gray-200"
            aria-hidden
          />
          <OptimisticInvoicesTable invoices={invoices} />
        </div>
      </Suspense>

      <div className="mt-5 flex w-full justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
}
