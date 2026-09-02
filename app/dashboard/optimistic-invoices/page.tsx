import { Suspense } from "react";
import { Metadata } from "next";
import Search, { SearchBarSkeletion } from "@/app/ui/search";
import { CreateInvoice } from "@/app/ui/invoices/buttons";
import { lusitana } from "@/app/ui/fonts";
import { InvoicesTableSkeleton, PaginationSkeleton } from "@/app/ui/skeletons";
import { fetchFilteredInvoices, fetchInvoicesPagesCount } from "@/app/lib/data";
import SortProducts from "@/app/ui/invoices/sort-products";
import { OptimisticInvoicesTable } from "@/app/ui/invoices/optimistic-table";
import { ExportInvoicesButton } from "@/app/ui/invoices/export-button";
import { InvoicesNavigationProvider } from "@/app/ui/invoices/navigation-context";
import { TableOverlay } from "@/app/ui/invoices/table-overlay";
import { PaginationWrapper } from "@/app/ui/invoices/pagination-wrapper";

export const metadata: Metadata = {
  title: "Invoices",
};

export default async function Page(props: {
  searchParams: Promise<{ query?: string; page?: string; sort?: string }>;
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
    <InvoicesNavigationProvider>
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
        <TableOverlay>
          <Suspense fallback={<InvoicesTableSkeleton />}>
            <div className="space-y-4 w-full">
              <div className="bg-white/50 rounded-md shadow-sm p-4">
                <OptimisticInvoicesTable invoices={invoices} />
              </div>

              <div className="bg-white/50 rounded-md shadow-sm p-4">
                <SortProducts />
              </div>
            </div>
          </Suspense>
        </TableOverlay>

        <div className="mt-5 flex w-full justify-center">
          <Suspense fallback={<PaginationSkeleton />}>
            <PaginationWrapper searchParams={props.searchParams} />
          </Suspense>
        </div>
      </div>
    </InvoicesNavigationProvider>
  );
}
