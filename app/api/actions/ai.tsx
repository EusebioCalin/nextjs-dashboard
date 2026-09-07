"use server";

import { streamUI } from "@ai-sdk/rsc";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { fetchInvoiceById } from "@/app/lib/data";

export async function continueConversation(input: string) {
  const result = await streamUI({
    model: google("gemini-3.6-flash"),
    prompt: input,
    text: ({ content }) => (
      <p className="bg-gray-100 text-gray-800 p-3 rounded-lg text-sm">
        {content}
      </p>
    ),
    tools: {
      showInvoiceDetails: {
        description:
          "Displays an invoice card when the user asks about a specific invoice ID",
        parameters: z.object({
          invoiceId: z
            .string()
            .describe("The ID of the invoice, e.g., inv_123"),
        }),
        generate: async function* ({ invoiceId }) {
          // 1. Yield an instant loading skeleton to the stream
          yield (
            <div className="animate-pulse border rounded-lg p-4 bg-gray-50 space-y-2 my-2">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-6 bg-gray-200 rounded w-1/2" />
            </div>
          );

          // 2. Perform DB lookup on the server
          const invoice = await fetchInvoiceById(invoiceId);

          if (!invoice) {
            return (
              <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm my-2">
                Invoice #{invoiceId} not found.
              </div>
            );
          }

          // 3. Return the fully rendered React Server Component
          return (
            <div className="border border-gray-200 bg-white shadow-sm rounded-lg p-4 space-y-2 my-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-800">
                  Invoice #{invoice.id}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-800 uppercase">
                  {invoice.status}
                </span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">
                ${(invoice.amount / 100).toFixed(2)}
              </p>
              <p className="text-xs text-gray-500">
                Customer: {invoice.customer_id}
              </p>
            </div>
          );
        },
      },
    },
  });

  return result.value;
}
