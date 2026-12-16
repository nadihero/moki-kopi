import { db } from "./db";

export async function getProducts() {
  const [rows] = await db.query(
    "SELECT id, name, category, description, price, image FROM products WHERE is_active ORDER BY sort_order, name",
  );
  return rows;
}

export async function getOrders(userId) {
  const [orders] = await db.execute(
    "SELECT id, order_type AS orderType, status, payment_method AS paymentMethod, total, created_at AS createdAt FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 50",
    [userId],
  );
  if (!orders.length) return [];
  const [items] = await db.query(
    "SELECT id, order_id AS orderId, product_name AS name, size, unit_price AS unitPrice, qty FROM order_items WHERE order_id IN (?) ORDER BY id",
    [orders.map((o) => o.id)],
  );
  return orders.map((order) => ({ ...order, items: items.filter((i) => i.orderId === order.id) }));
}

export async function countOrders(userId) {
  const [[row]] = await db.execute("SELECT COUNT(*) AS n FROM orders WHERE user_id = ?", [userId]);
  return row.n;
}

const reportTimezone = process.env.APP_TIMEZONE || "Asia/Makassar";

export function getTodayInAppTimezone() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: reportTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function isValidReportDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1000) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function localMidnightAsUtc(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const targetTimestamp = Date.UTC(year, month - 1, day);
  let timestamp = targetTimestamp;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: reportTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]),
    );
    const localTimestamp = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );
    const adjustment = targetTimestamp - localTimestamp;
    timestamp += adjustment;
    if (adjustment === 0) break;
  }

  return new Date(timestamp).toISOString().slice(0, 19).replace("T", " ");
}

export async function getDailyOrderReport(date) {
  const [year, month, day] = date.split("-").map(Number);
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
  const start = localMidnightAsUtc(date);
  const end = localMidnightAsUtc(nextDate);
  const [summaryRows, orderRows] = await Promise.all([
    db.execute(
      `SELECT COUNT(*) AS orderCount,
              COALESCE(SUM(total), 0) AS totalSales,
              COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN total ELSE 0 END), 0) AS cashTotal,
              COALESCE(SUM(CASE WHEN payment_method = 'transfer' THEN total ELSE 0 END), 0) AS transferTotal,
              COALESCE(SUM(CASE WHEN payment_method IS NULL THEN total ELSE 0 END), 0) AS unreportedTotal
       FROM orders
       WHERE status = 'completed' AND created_at >= ? AND created_at < ?`,
      [start, end],
    ),
    db.execute(
      `SELECT o.id, o.total, o.payment_method AS paymentMethod, o.created_at AS createdAt, u.name AS cashier
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.status = 'completed' AND o.created_at >= ? AND o.created_at < ?
       ORDER BY o.created_at DESC, o.id DESC`,
      [start, end],
    ),
  ]);
  const summary = summaryRows[0][0];
  const orders = orderRows[0].map((order) => ({
    ...order,
    total: Number(order.total),
  }));

  return {
    orderCount: Number(summary.orderCount),
    totalSales: Number(summary.totalSales),
    cashTotal: Number(summary.cashTotal),
    transferTotal: Number(summary.transferTotal),
    unreportedTotal: Number(summary.unreportedTotal),
    orders,
  };
}
