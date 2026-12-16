import { getUser } from "./auth";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const fail = (status, message) => {
  throw new ApiError(status, message);
};

// Pembungkus route handler: cek asal request, login, dan format error
export function route(handler, { auth = true, admin = false } = {}) {
  return async (request, context) => {
    try {
      if (request.method !== "GET") {
        const origin = request.headers.get("origin");
        const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
        if (origin && URL.parse(origin)?.host !== host) fail(403, "Asal request ditolak");
      }
      const user = auth ? await getUser() : null;
      if (auth && !user) fail(401, "Silakan login dulu");
      if (admin && user?.role !== "admin") fail(403, "Khusus admin");
      return await handler(request, { ...context, user });
    } catch (error) {
      if (error instanceof ApiError) {
        return Response.json({ error: error.message }, { status: error.status });
      }
      console.error(error);
      return Response.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
    }
  };
}

export async function body(request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") fail(400, "Body harus JSON");
  return data;
}

export function text(value, label, { min = 1, max = 190 } = {}) {
  const result = typeof value === "string" ? value.trim() : "";
  if (result.length < min || result.length > max) fail(400, `${label} harus ${min}-${max} karakter`);
  return result;
}

export function email(value) {
  const result = text(value, "Email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) fail(400, "Email tidak valid");
  return result;
}

export function password(value) {
  // bcrypt hanya membaca 72 byte pertama
  if (typeof value !== "string" || value.length < 8 || Buffer.byteLength(value) > 72) {
    fail(400, "Password harus 8-72 karakter");
  }
  return value;
}
