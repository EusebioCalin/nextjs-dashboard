import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";

export function ExportInvoicesButton() {
  return (
    <a
      href="/api/invoices/export"
      download
      className="flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <ArrowDownTrayIcon className="w-5" />
      <span className="hidden md:inline">Export CSV</span>
    </a>
  );
}
