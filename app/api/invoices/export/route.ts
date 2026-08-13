import { auth } from '@/auth';
import postgres from 'postgres';
import { NextResponse } from 'next/server';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function GET() {
  // 1. Authenticate session via Auth.js
  const session = await auth();
  if (!session?.user) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    // 2. Fetch invoice records joined with customer data
    const data = await sql`
      SELECT
        i.id,
        c.name AS customer_name,
        c.email AS customer_email,
        i.amount,
        i.status,
        i.date
      FROM invoices i
      JOIN customers c ON i.customer_id = c.id
      ORDER BY i.date DESC
    `;

    // 3. Define CSV headers
    const csvHeaders = ['Invoice ID', 'Customer Name', 'Customer Email', 'Amount ($)', 'Status', 'Date'];

    // Helper to safely escape CSV cell values containing commas, quotes, or newlines
    const escapeCsvField = (field: string | number) => {
      const str = String(field ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // Format query rows into CSV strings
    const rows = data.map((row) =>
      [
        row.id,
        row.customer_name,
        row.customer_email,
        (Number(row.amount) / 100).toFixed(2),
        row.status,
        row.date,
      ]
        .map(escapeCsvField)
        .join(',')
    );

    // Combine headers and rows into full CSV content
    const csvContent = [csvHeaders.join(','), ...rows].join('\n');

    // 4. Return as downloadable file response
    const dateStr = new Date().toISOString().split('T')[0];
    return new Response(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="invoices-export-${dateStr}.csv"`,
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error) {
    console.error('CSV Export Error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}