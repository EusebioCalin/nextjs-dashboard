import { fetchCustomers, fetchInvoiceById } from "@/app/lib/data";
import { Modal } from "@/app/ui/invoices/modal";
import EditInvoiceForm from "@/app/ui/invoices/edit-form";
import { notFound } from "next/navigation";

export default async function InterceptedEditInvoiceModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await fetchInvoiceById(id);
  const customers = await fetchCustomers();

  if (!invoice) {
    notFound();
  }

  return (
    <Modal>
      <h2 className="text-xl font-bold mb-4">Edit Invoice (Modal)</h2>
      <EditInvoiceForm invoice={invoice} customers={customers} />
    </Modal>
  );
}
