export function AdminTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-4xl">{title}</h1>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-6 ring-1 ring-canela/10 ${className}`}>{children}</div>;
}

export const STATUS_LABEL: Record<string, string> = { pending: "Pendente", paid: "Paga", failed: "Falhou", cancelled: "Cancelada", refunded: "Devolvida" };
export const STATUS_CLASS: Record<string, string> = {
  pending: "bg-acafrao-100 text-acafrao-600", paid: "bg-green-100 text-green-900", failed: "bg-red-100 text-red-900",
  cancelled: "bg-stone-200 text-stone-700", refunded: "bg-blue-100 text-blue-900",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLASS[status] ?? ""}`}>{STATUS_LABEL[status] ?? status}</span>;
}
