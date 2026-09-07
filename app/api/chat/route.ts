import { streamText, convertToModelMessages, tool, isStepCount } from 'ai';
import { google } from '@ai-sdk/google';
import z from 'zod';
import { fetchFilteredInvoices } from "@/app/lib/data";
import { InvoicesTable } from '@/app/lib/definitions';

export async function POST(req: Request) {
  const { messages } = await req.json();
  // console.log('messages', messages);
  const result = await streamText({
    onLanguageModelCallStart: (event) => {
      console.log('Language model call started:', event);
    },
    onLanguageModelCallEnd: (event) => {
      console.log('Language model call ended:', event);
    },
    model: google('gemini-3.5-flash-lite'),
    messages: await convertToModelMessages(messages),
    tools: {
      weather: tool({
        description: 'Get the current weather for a given location (Celsius).',
        inputSchema: z.object({
          location: z.string().describe('The location to get the weather for (e.g., "Bucharest, RO").'),
        }),
        execute: async ({ location }) => {
          const temperature = Math.round(Math.random() * 30); // Simulate a temperature reading
          console.log(`Weather tool executed for location: ${location}, temperature: ${temperature}°C`);
          return {
            location,
            temperature,
          };
        }
      }),
      getInvoiceById: tool({
        description: 'Get detailed information about a specific invoice by its invoice ID or number.',
        inputSchema: z.object({
          invoiceId: z.string().describe('The ID or number of the invoice (e.g., INV-1001)'),
        }),
        execute: async ({ invoiceId }) => {
          // 🛠️ Replace this with your actual database or API lookup
          // e.g., const invoice = await db.invoices.findUnique({ where: { id: invoiceId } });
          try {
            const invoices = await fetchFilteredInvoices(invoiceId, 1, "asc",); // Simulate a database lookup
            const invoice: InvoicesTable = invoices[0];
            console.log('Fetched invoice:', invoice);
            if (!invoice) {
              // 🟢 Return a result state instead of throwing
              return {
                success: false,
                message: `Invoice #${invoiceId} was not found.`
              };
            }
            return {
              success: true,
              invoice: {
                invoiceId: invoice.id,
                status: invoice.status,
                total: invoice.amount,
                currency: 'dollars',
                customerName: invoice.name,
                date: invoice.date,
              }
            };
          } catch (error) {
            console.error('Error in getInvoiceDetails:', error);
            return { success: false, message: 'Failed to retrieve invoice details due to a server error.' };
          }
        },
      }),
    },
  });
  // console.log('result', result);

  console.log('result usage', result.usage);
  console.log('result steps', result.steps);
  console.log('result response', (await result.finalStep).response);
  return result.toUIMessageStreamResponse();
}


// const result = streamText({
//   model: google('gemini-3.6-flash'),
//   messages,
//   // tools: {
//   //   getInvoice: tool({
//   //     description: 'Fetch details for a specific invoice',
//   //     parameters: z.object({ invoiceId: z.string() }),
//   //     execute: async ({ invoiceId }) => {
//   //       // Fetch data from database
//   //       return { id: invoiceId, amount: 250, status: 'PAID', vendor: 'Acme Corp' };
//   //     },
//   //   }),
//   // },
// });

// return result.toDataStreamResponse();
// }