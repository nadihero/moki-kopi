import { body, fail, route } from "@/lib/api";
import { getOrders } from "@/lib/data";
import { db } from "@/lib/db";
import { ORDER_TYPES, SIZES, unitPrice } from "@/lib/shared";

export const GET = route(async (request, { user }) => Response.json(await getOrders(user.id)));

export const POST = route(async (request, { user }) => {
  const { orderType, items } = await body(request);
  if (!ORDER_TYPES.includes(orderType)) fail(400, "Tipe pesanan tidak valid");
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) fail(400, "Keranjang tidak valid");
  for (const item of items) {
    const valid =
      typeof item?.productId === "string" &&
      SIZES.includes(item.size) &&
      Number.isInteger(item.qty) &&
      item.qty >= 1 &&
      item.qty <= 99;
    if (!valid) fail(400, "Item pesanan tidak valid");
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [products] = await connection.query(
      "SELECT id, name, price FROM products WHERE is_active AND id IN (?)",
      [items.map((i) => i.productId)],
    );
    // Harga selalu dihitung dari database, bukan dari kiriman browser
    const lines = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) fail(400, "Ada menu yang sudah tidak tersedia");
      return { ...item, name: product.name, price: unitPrice(product.price, item.size) };
    });
    const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    const [order] = await connection.execute(
      "INSERT INTO orders (user_id, order_type, total, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())",
      [user.id, orderType, total],
    );
    await connection.query(
      "INSERT INTO order_items (order_id, product_id, product_name, size, unit_price, qty) VALUES ?",
      [lines.map((l) => [order.insertId, l.productId, l.name, l.size, l.price, l.qty])],
    );
    await connection.commit();
    return Response.json({ id: order.insertId, total }, { status: 201 });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});
