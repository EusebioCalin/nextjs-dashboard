import { fetchCustomerMetrics } from "@/app/lib/data";
import {
  UserGroupIcon,
  DocumentDuplicateIcon,
  BanknotesIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

export default async function CustomerMetrics() {
  const metrics = await fetchCustomerMetrics();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        title="Total Customers"
        value={metrics.totalCustomers}
        icon={UserGroupIcon}
      />
      <MetricCard
        title="Total Invoices"
        value={metrics.totalInvoices}
        icon={DocumentDuplicateIcon}
      />
      <MetricCard
        title="Total Paid"
        value={`$${metrics.totalPaid.toFixed(2)}`}
        icon={BanknotesIcon}
      />
      <MetricCard
        title="Total Pending"
        value={`$${metrics.totalPending.toFixed(2)}`}
        icon={ClockIcon}
      />
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl bg-gray-50 p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-gray-700" />
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      </div>
      <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}
