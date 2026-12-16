import bcrypt from "bcryptjs";
import { body, email, fail, password, route, text } from "@/lib/api";
import { db } from "@/lib/db";

export const POST = route(
  async (request) => {
    const data = await body(request);
    const name = text(data.name, "Nama", { max: 100 });
    const address = email(data.email);
    const hashed = await bcrypt.hash(password(data.password), 12);

    try {
      await db.execute(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'customer')",
        [name, address, hashed],
      );
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") fail(409, "Email sudah terdaftar");
      throw error;
    }

    return Response.json({ ok: true }, { status: 201 });
  },
  { admin: true },
);
