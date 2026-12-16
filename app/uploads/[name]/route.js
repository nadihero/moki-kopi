import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/upload";

const TYPES = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

// File yang di-upload setelah build tidak dilayani dari public/, jadi lewat sini
export async function GET(request, { params }) {
  const { name } = await params;
  const match = /^[0-9a-f-]{36}\.(png|jpg|webp)$/.exec(name);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    return new Response(await readFile(path.join(UPLOAD_DIR, name)), {
      headers: {
        "Content-Type": TYPES[match[1]],
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
