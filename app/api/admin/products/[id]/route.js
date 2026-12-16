import { fail, route } from "@/lib/api";
import { db } from "@/lib/db";
import { productForm } from "@/lib/product-form";

export const PATCH = route(
  async (request, { params }) => {
    const { id } = await params;
    const p = await productForm(request);
    const [result] = await db.execute(
      `UPDATE products SET name = ?, category = ?, description = ?, price = ?, is_active = ?,
       image = COALESCE(?, image) WHERE id = ?`,
      [p.name, p.category, p.description, p.price, p.isActive, p.image, id],
    );
    if (!result.affectedRows) fail(404, "Menu tidak ditemukan");
    return Response.json({ ok: true });
  },
  { admin: true },
);

export const DELETE = route(
  async (request, { params }) => {
    const { id } = await params;
    try {
      const [result] = await db.execute("DELETE FROM products WHERE id = ?", [id]);
      if (!result.affectedRows) fail(404, "Menu tidak ditemukan");
    } catch (error) {
      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        fail(409, "Menu ini sudah pernah dipesan. Nonaktifkan saja lewat Edit.");
      }
      throw error;
    }
    return Response.json({ ok: true });
  },
  { admin: true },
);
