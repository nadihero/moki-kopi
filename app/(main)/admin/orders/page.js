import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import AdminOrderActions from "@/components/admin/AdminOrderActions";
import AutoRefresh from "@/components/admin/AutoRefresh";
import OrderCard from "@/components/OrderCard";
import { getAllOrders } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { STATUS } from "@/lib/format";

export default async function AdminOrdersPage({ searchParams }) {
  const user = await requireAdmin();
  const { status: requested } = await searchParams;
  const status = Object.hasOwn(STATUS, requested ?? "") ? requested : null;
  const orders = await getAllOrders(status);

  return (
    <AdminShell user={user}>
      <AutoRefresh />
      <div className="chips">
        {[[null, "Semua"], ...Object.entries(STATUS)].map(([value, label]) => (
          <Link
            key={label}
            href={value ? `/admin/orders?status=${value}` : "/admin/orders"}
            className={value === status ? "active" : ""}
          >
            {label}
          </Link>
        ))}
      </div>
      {orders.length === 0 && <p className="empty">Tidak ada pesanan.</p>}
      <div className="cards">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order}>
            {order.status === "pending" && <AdminOrderActions id={order.id} />}
          </OrderCard>
        ))}
      </div>
    </AdminShell>
  );
}
