import { body, fail, route } from "@/lib/api";
import { db } from "@/lib/db";

export const PATCH = route(async (request, { params, user }) => {
  const { id } = await params;
  const { status, paymentMethod } = await body(request);
  let result;

  if (status === "cancelled") {
    [result] = await db.execute(
      "UPDATE orders SET status = ? WHERE id = ? AND user_id = ? AND status = 'pending'",
      [status, Number(id) || 0, user.id],
    );
  } else if (status === "completed") {
    if (!["cash", "transfer"].includes(paymentMethod)) fail(400, "Metode pembayaran tidak valid");
    [result] = await db.execute(
      "UPDATE orders SET status = ?, payment_method = ? WHERE id = ? AND user_id = ? AND status = 'pending'",
      [status, paymentMethod, Number(id) || 0, user.id],
    );
  } else {
    fail(400, "Status tidak valid");
  }

  if (!result.affectedRows) fail(404, "Pesanan tidak ditemukan atau sudah diproses");
  return Response.json({ ok: true });
});
