export default function InvoicesLayout({
  children,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return <div className="w-full">{children}</div>;
}
