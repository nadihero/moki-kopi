import { body, fail, route } from "@/lib/api";
import { db } from "@/lib/db";

export const PATCH = route(
  async (request, { params, user }) => {
    const id = Number((await params).id) || 0;
    const { role } = await body(request);
    if (!["customer", "admin"].includes(role)) fail(400, "Role tidak valid");
    // Admin tidak bisa mengubah dirinya sendiri, jadi selalu ada minimal satu admin
    if (id === user.id) fail(400, "Tidak bisa mengubah role sendiri");
    const [result] = await db.execute("UPDATE users SET role = ? WHERE id = ?", [role, id]);
    if (!result.affectedRows) fail(404, "Pengguna tidak ditemukan");
    return Response.json({ ok: true });
  },
  { admin: true },
);
