import OrderActions from "@/components/OrderActions";
import OrderCard from "@/components/OrderCard";
import PageShell from "@/components/PageShell";
import { requireUser } from "@/lib/auth";
import { getOrders } from "@/lib/data";
import { STATUS } from "@/lib/format";
import Link from "next/link";
import HistorySearch from "@/components/HistorySearch";

export default async function HistoryPage({ searchParams }) {
  const user = await requireUser();
  const orders = await getOrders(user.id);
  const { status, q } = await searchParams;
  const selectedStatus = ["all", "pending", "completed", "cancelled"].includes(status)
    ? status
    : "pending";
  const query = typeof q === "string" ? q.trim() : "";
  const statusFilteredOrders =
    selectedStatus === "all"
      ? orders
      : orders.filter((order) => order.status === selectedStatus);
  const filteredOrders = query
    ? statusFilteredOrders.filter((order) => {
        const searchableText = [
          order.id,
          order.orderType,
          STATUS[order.status],
          order.paymentMethod,
          ...order.items.map((item) => item.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return searchableText.includes(query.toLowerCase());
      })
    : statusFilteredOrders;

  const filters = [
    { value: "pending", label: "Diproses (Waiting List)" },
    { value: "completed", label: "Selesai" },
    { value: "cancelled", label: "Dibatalkan" },
    { value: "all", label: "Semua" },
  ];

  const groupedOrders = filteredOrders.reduce((groups, order) => {
    const dateLabel = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeZone: process.env.APP_TIMEZONE || "Asia/Makassar",
    }).format(order.createdAt);

    if (!groups.has(dateLabel)) groups.set(dateLabel, []);
    groups.get(dateLabel).push(order);
    return groups;
  }, new Map());

  return (
    <PageShell user={user} title="History">
      <HistorySearch initialQuery={query} status={selectedStatus} />

      <nav className="pills history-filters" aria-label="Filter status pesanan">
        {filters.map((filter) => {
          const params = new URLSearchParams();
          if (filter.value !== "pending") params.set("status", filter.value);
          if (query) params.set("q", query);
          const search = params.toString();
          const href = search ? `/history?${search}` : "/history";
          return (
            <Link
              key={filter.value}
              href={href}
              className={selectedStatus === filter.value ? "active" : ""}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {filteredOrders.length === 0 && (
        <p className="empty">
          {orders.length === 0
            ? "Belum ada pesanan."
            : query
              ? "Tidak ada pesanan yang cocok dengan pencarian."
              : "Tidak ada pesanan dengan status ini."}
        </p>
      )}
      {[...groupedOrders.entries()].map(([dateLabel, dateOrders]) => (
        <section className="history-group" key={dateLabel}>
          <div className="history-date" role="separator">
            <span>{dateLabel}</span>
          </div>
          <div className="stack history-stack">
            {dateOrders.map((order) => (
              <OrderCard key={order.id} order={order}>
                {order.status === "pending" && <OrderActions id={order.id} />}
              </OrderCard>
            ))}
          </div>
        </section>
      ))}
    </PageShell>
  );
}
