import bcrypt from "bcryptjs";
import { body, fail, route } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";

// Maks 5 kali gagal per email dalam 15 menit (disimpan di memori, cukup untuk satu server)
const failures = new Map();
const WINDOW = 15 * 60 * 1000;

export const POST = route(
  async (request) => {
    const data = await body(request);
    const address = String(data.email ?? "").trim().toLowerCase().slice(0, 190);
    let entry = failures.get(address);
    if (!entry || entry.until < Date.now()) entry = { count: 0, until: Date.now() + WINDOW };
    if (entry.count >= 5) fail(429, "Terlalu banyak percobaan, coba lagi 15 menit lagi");
    // Dihitung sebelum cek password supaya request serentak ikut terhitung
    entry.count++;
    if (failures.size > 10000) failures.clear();
    failures.set(address, entry);

    const [rows] = await db.execute("SELECT id, password_hash FROM users WHERE email = ?", [address]);
    const ok = rows[0] && (await bcrypt.compare(String(data.password ?? ""), rows[0].password_hash));
    if (!ok) fail(401, "Email atau password salah");
    failures.delete(address);
    await createSession(rows[0].id, request);
    return Response.json({ ok: true });
  },
  { auth: false },
);
