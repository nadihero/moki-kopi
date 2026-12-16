import { db } from "./db";

// Awal hari ini di zona waktu toko, dalam UTC
function startOfToday() {
  const timeZone = process.env.APP_TIMEZONE || "Asia/Makassar";
  const now = new Date();
  const day = new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
  const offset = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")
    .value.replace("GMT", "");
  return new Date(`${day}T00:00:00${offset || "Z"}`);
}

export async function getSummary() {
  const since = startOfToday();
  const [[today]] = await db.execute(
    `SELECT COUNT(*) AS orders,
       CAST(COALESCE(SUM(CASE WHEN status = 'completed' THEN total END), 0) AS UNSIGNED) AS revenue
     FROM orders WHERE created_at >= ?`,
    [since],
  );
  const [[all]] = await db.query(
    `SELECT CAST(COALESCE(SUM(status = 'pending'), 0) AS UNSIGNED) AS pending,
       CAST(COALESCE(SUM(CASE WHEN status = 'completed' THEN total END), 0) AS UNSIGNED) AS revenue
     FROM orders`,
  );
  const [top] = await db.query(
    `SELECT i.product_id AS id, MAX(i.product_name) AS name, CAST(SUM(i.qty) AS UNSIGNED) AS qty
     FROM order_items i JOIN orders o ON o.id = i.order_id
     WHERE o.status = 'completed' GROUP BY i.product_id ORDER BY qty DESC LIMIT 5`,
  );
  return { today, pending: all.pending, revenue: all.revenue, top };
}

export async function getAllOrders(status) {
  const [orders] = await db.execute(
    `SELECT o.id, o.order_type AS orderType, o.status, o.total, o.created_at AS createdAt, u.name AS customer
     FROM orders o JOIN users u ON u.id = o.user_id
     ${status ? "WHERE o.status = ?" : ""} ORDER BY o.id DESC LIMIT 100`,
    status ? [status] : [],
  );
  if (!orders.length) return [];
  const [items] = await db.query(
    "SELECT id, order_id AS orderId, product_name AS name, size, unit_price AS unitPrice, qty FROM order_items WHERE order_id IN (?) ORDER BY id",
    [orders.map((o) => o.id)],
  );
  return orders.map((order) => ({ ...order, items: items.filter((i) => i.orderId === order.id) }));
}

export async function getAllProducts() {
  const [rows] = await db.query(
    "SELECT id, name, category, description, price, image, is_active AS isActive FROM products ORDER BY sort_order, name",
  );
  return rows;
}

export async function getUsers() {
  const [rows] = await db.query(
    `SELECT u.id, u.name, u.email, u.role, COUNT(o.id) AS orders
     FROM users u LEFT JOIN orders o ON o.user_id = u.id
     GROUP BY u.id ORDER BY u.id LIMIT 500`,
  );
  return rows;
}
