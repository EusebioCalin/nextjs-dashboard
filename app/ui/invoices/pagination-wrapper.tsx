import { fetchInvoicesPagesCount } from "@/app/lib/data";
import Pagination from "./pagination";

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
