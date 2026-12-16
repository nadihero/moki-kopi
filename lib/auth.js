import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

const COOKIE = "moki_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 hari
const hash = (token) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId, request) {
  const token = randomBytes(32).toString("base64url");
  await db.execute("DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()");
  await db.execute(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 7 DAY)",
    [hash(token), userId],
  );
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: proto.startsWith("https"),
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await db.execute("DELETE FROM sessions WHERE token_hash = ?", [hash(token)]);
  store.delete(COOKIE);
}

// Logout dari semua perangkat lain (dipakai setelah ganti password)
export async function destroyOtherSessions(userId) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await db.execute("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?", [userId, hash(token)]);
}

export async function getCurrentSession(userId) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [rows] = await db.execute(
    "SELECT expires_at AS expiresAt FROM sessions WHERE token_hash = ? AND user_id = ? AND expires_at > UTC_TIMESTAMP()",
    [hash(token), userId],
  );
  return rows[0] ?? null;
}

export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [rows] = await db.execute(
    `SELECT u.id, u.name, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [hash(token)],
  );
  return rows[0] ?? null;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}

export async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}
