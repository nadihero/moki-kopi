import { randomUUID } from "node:crypto";
import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { productForm } from "@/lib/product-form";

export const POST = route(
  async (request) => {
    const p = await productForm(request);
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    const id = `${slug || "menu"}-${randomUUID().slice(0, 6)}`;
    await db.execute(
      `INSERT INTO products (id, name, category, description, price, image, is_active, sort_order)
       SELECT ?, ?, ?, ?, ?, ?, ?, COALESCE(MAX(sort_order), 0) + 1 FROM products`,
      [id, p.name, p.category, p.description, p.price, p.image ?? "/assets/menu.png", p.isActive],
    );
    return Response.json({ id }, { status: 201 });
  },
  { admin: true },
);
