"use client";
import Image from "next/image";
import { UpdateInvoice, DeleteInvoice } from "@/app/ui/invoices/buttons";
import InvoiceStatus from "@/app/ui/invoices/status";
import { formatDateToLocal, formatCurrency } from "@/app/lib/utils";
import { useOptimistic, useState, useTransition } from "react";
import { deleteInvoice } from "@/app/lib/actions";
import { InvoicesTable as InvoiceTableType } from "@/app/lib/definitions";
import { TrashIcon } from "@heroicons/react/16/solid";

export const OptimisticInvoicesTable = ({
  invoices,
}: {
  invoices: InvoiceTableType[];
}) => {
  // const invoices = await fetchFilteredInvoices(query, currentPage, sort);

  const [isLoading, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // 1. Setup useOptimistic hook
  // First arg: initial server data
  // Second arg: reducer function defining how optimistic updates mutate state
  const [optimisticInvoices, setOptimisticInvoices] = useOptimistic(
    invoices,
    (currentInvoices, action: { type: "DELETE"; id: string }) => {
      console.log("Optimistic update for invoice ID:", action);
      console.log("Current invoices before update:", currentInvoices);

      if (action.type === "DELETE") {
        return currentInvoices.filter((invoice) => invoice.id !== action.id);
      }
      return currentInvoices;
    },
  );

  const deleteInvoiceAction = async (id: string) => {
    setOptimisticInvoices({ type: "DELETE", id });
    // Execute the actual Server Action in the background
    try {
      const res = await deleteInvoice(id);
      if (!res.success) {
        setError(res.message || "Failed to delete invoice.");
      }
    } catch (error) {
      console.error("Error deleting invoice:", error);
    }
  };

  const handleDelete = async (id: string) => {
    console.log("Optimistic UI update triggered for invoice ID:", id);
    // Trigger UI update immediately in a React transition
    startTransition(async () => {
      await deleteInvoiceAction(id);
    });
  };

  return (
    <div className="mt-6 flow-root">
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}
      <div className="inline-block min-w-full align-middle">
        <div className="rounded-lg bg-gray-50 p-2 md:pt-0 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/50 rounded-lg flex items-center justify-center z-10">
              <div className="text-center">
                <div className="inline-block animate-spin">
                  <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
                </div>
                <p className="mt-2 text-gray-600">Loading...</p>
              </div>
            </div>
          )}
          <div className="md:hidden">
            {optimisticInvoices?.map((invoice) => (
              <div
                key={invoice.id}
                className="mb-2 w-full rounded-md bg-white p-4"
              >
                <div className="flex items-center justify-between border-b pb-4">
                  <div>
                    <div className="mb-2 flex items-center">
                      <Image
                        src={invoice.image_url}
                        className="mr-2 rounded-full"
                        width={28}
                        height={28}
                        alt={`${invoice.name}'s profile picture`}
                      />
                      <p>{invoice.name}</p>
                    </div>
                    <p className="text-sm text-gray-500">{invoice.email}</p>
                  </div>
                  <InvoiceStatus status={invoice.status} />
                </div>
                <div className="flex w-full items-center justify-between pt-4">
                  <div>
                    <p className="text-xl font-medium">
                      {formatCurrency(invoice.amount)}
                    </p>
                    <p>{formatDateToLocal(invoice.date)}</p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <UpdateInvoice id={invoice.id} />
                    <DeleteInvoice id={invoice.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <table className="hidden min-w-full text-gray-900 md:table">
            <thead className="rounded-lg text-left text-sm font-normal">
              <tr>
                <th scope="col" className="px-4 py-5 font-medium sm:pl-6">
                  Customer
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Email
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Amount
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Date
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Status
                </th>
                <th scope="col" className="relative py-3 pl-6 pr-3">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {optimisticInvoices?.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="w-full border-b py-3 text-sm last-of-type:border-none [&:first-child>td:first-child]:rounded-tl-lg [&:first-child>td:last-child]:rounded-tr-lg [&:last-child>td:first-child]:rounded-bl-lg [&:last-child>td:last-child]:rounded-br-lg"
                >
                  <td className="whitespace-nowrap py-3 pl-6 pr-3">
                    <div className="flex items-center gap-3">
                      <Image
                        src={invoice.image_url}
                        className="rounded-full"
                        width={28}
                        height={28}
                        alt={`${invoice.name}'s profile picture`}
                      />
                      <p>{invoice.name}</p>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {invoice.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {formatCurrency(invoice.amount)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDateToLocal(invoice.date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <InvoiceStatus status={invoice.status} />
                  </td>
                  <td className="whitespace-nowrap py-3 pl-6 pr-3">
                    <div className="flex justify-end gap-3">
                      <UpdateInvoice id={invoice.id} />
                      {/* <DeleteInvoice id={invoice.id} /> */}
                      <button
                        type="button"
                        onClick={() => handleDelete(invoice.id)}
                        className="rounded-md border p-2 hover:bg-gray-100 text-red-600"
                      >
                        <TrashIcon className="w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
