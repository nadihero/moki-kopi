import { body, fail, route } from "@/lib/api";
import { db } from "@/lib/db";

export const PATCH = route(
  async (request, { params }) => {
    const { id } = await params;
    const { status } = await body(request);
    if (!["completed", "cancelled"].includes(status)) fail(400, "Status tidak valid");
    const [result] = await db.execute("UPDATE orders SET status = ? WHERE id = ? AND status = 'pending'", [
      status,
      Number(id) || 0,
    ]);
    if (!result.affectedRows) fail(404, "Pesanan tidak ditemukan atau sudah diproses");
    return Response.json({ ok: true });
  },
  { admin: true },
);
