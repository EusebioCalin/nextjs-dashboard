import { Suspense } from 'react';
import CustomerMetrics from '@/app/ui/customers/metrics';
import CustomersTable from '@/app/ui/customers/table';
import { CustomerMetricsSkeleton, CustomersTableSkeleton } from '@/app/ui/skeletons';
import Search from '@/app/ui/search';

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string }>;
}) {
  const { query } = await searchParams;
  const searchQuery = query || '';

  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold mb-6">Customer Analytics</h1>

      {/* 1. Metric Cards Slot (Independent Suspense Boundary) */}
      <Suspense fallback={<CustomerMetricsSkeleton />}>
        <CustomerMetrics />
      </Suspense>

      <div className="mt-8 flex items-center justify-between gap-2">
        <Search placeholder="Search customers..." />
      </div>

      {/* 2. Customer Table Slot (Independent Suspense Boundary, keyed by searchQuery) */}
      <Suspense key={searchQuery} fallback={<CustomersTableSkeleton />}>
        <CustomersTable query={searchQuery} />
      </Suspense>
    </div>
  );
}