import { fetchCustomers, fetchInvoiceById } from "@/app/lib/data";
import { Modal } from "@/app/ui/invoices/modal";
import EditInvoiceForm from "@/app/ui/invoices/edit-form";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const InterceptedEditInvoiceModal = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => (
  <Modal>
    <h2 className="text-xl font-bold mb-4">Edit Invoice (Modal)</h2>
    <Suspense fallback={<EditFormSkeleton />}>
      <EditInvoiceModalContent params={params} />
    </Suspense>
  </Modal>
);

// 2. Async inner component awaits params and fetches data inside <Suspense>
async function EditInvoiceModalContent(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;

  // 🟢 Parallelize database fetches to prevent waterfalls
  const [invoice, customers] = await Promise.all([
    fetchInvoiceById(id),
    fetchCustomers(),
  ]);

  if (!invoice) {
    notFound();
  }

  return <EditInvoiceForm invoice={invoice} customers={customers} />;
}

// 3. Clean loading skeleton rendered inside the open modal
function EditFormSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-4 w-24 bg-gray-200 rounded" />
      <div className="h-10 w-full bg-gray-100 rounded-md" />
      <div className="h-4 w-24 bg-gray-200 rounded" />
      <div className="h-10 w-full bg-gray-100 rounded-md" />
      <div className="flex justify-end gap-2 pt-4">
        <div className="h-10 w-20 bg-gray-200 rounded-md" />
        <div className="h-10 w-24 bg-blue-200 rounded-md" />
      </div>
    </div>
  );
}

export default InterceptedEditInvoiceModal;
