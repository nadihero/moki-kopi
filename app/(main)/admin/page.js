import AdminShell from "@/components/admin/AdminShell";
import AutoRefresh from "@/components/admin/AutoRefresh";
import { getSummary } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/shared";

export default async function AdminPage() {
  const user = await requireAdmin();
  const { today, pending, revenue, top } = await getSummary();
  const stats = [
    ["Pendapatan hari ini", money(today.revenue)],
    ["Pesanan hari ini", today.orders],
    ["Menunggu diproses", pending],
    ["Total pendapatan", money(revenue)],
  ];

  return (
    <AdminShell user={user}>
      <AutoRefresh />
      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="panel" key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="panel stack">
        <h2>Menu terlaris</h2>
        {top.length === 0 ? (
          <p className="empty">Belum ada pesanan selesai.</p>
        ) : (
          <ul>
            {top.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <span>{item.qty} terjual</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminShell>
  );
}
