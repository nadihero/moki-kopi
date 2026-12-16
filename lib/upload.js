import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fail } from "./api";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX = 2 * 1024 * 1024;

// Jenis file ditentukan dari isinya, bukan dari nama atau header kiriman browser
function extension(bytes) {
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
}

export async function saveImage(file) {
  if (file.size > MAX) fail(400, "Gambar maksimal 2 MB");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = extension(bytes);
  if (!ext) fail(400, "Gambar harus PNG, JPG, atau WEBP");
  const name = `${randomUUID()}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}
