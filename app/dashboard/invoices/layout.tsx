export default function InvoicesLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <div className="w-full">
      {children}
      {/* Render the modal parallel slot here */}
      {modal}
    </div>
  );
}
