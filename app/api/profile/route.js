import bcrypt from "bcryptjs";
import { body, email, fail, password, route, text } from "@/lib/api";
import { destroyOtherSessions } from "@/lib/auth";
import { db } from "@/lib/db";

export const GET = route(async (request, { user }) => Response.json(user));

export const PATCH = route(async (request, { user }) => {
  const data = await body(request);
  try {
    await db.execute("UPDATE users SET name = ?, email = ? WHERE id = ?", [
      text(data.name, "Nama", { max: 100 }),
      email(data.email),
      user.id,
    ]);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") fail(409, "Email sudah dipakai akun lain");
    throw error;
  }
  return Response.json({ ok: true });
});

// Ganti password
export const PUT = route(async (request, { user }) => {
  const data = await body(request);
  const next = password(data.newPassword);
  const [[row]] = await db.execute("SELECT password_hash FROM users WHERE id = ?", [user.id]);
  if (!(await bcrypt.compare(String(data.currentPassword ?? ""), row.password_hash))) {
    fail(400, "Password lama salah");
  }
  await db.execute("UPDATE users SET password_hash = ? WHERE id = ?", [await bcrypt.hash(next, 12), user.id]);
  await destroyOtherSessions(user.id);
  return Response.json({ ok: true });
});
