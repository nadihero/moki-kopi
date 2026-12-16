import { fail, text } from "./api";
import { CATEGORIES } from "./shared";
import { saveImage } from "./upload";

// Baca dan validasi form menu (multipart)
export async function productForm(request) {
  const form = await request.formData().catch(() => fail(400, "Form tidak valid"));
  const price = Number(form.get("price"));
  if (!Number.isInteger(price) || price < 100 || price > 10_000_000) fail(400, "Harga tidak valid");
  const category = form.get("category");
  if (!CATEGORIES.some(([value]) => value === category)) fail(400, "Kategori tidak valid");

  const values = {
    name: text(form.get("name"), "Nama menu", { max: 100 }),
    category,
    description: text(form.get("description") ?? "", "Deskripsi", { min: 0, max: 255 }),
    price,
    isActive: form.get("isActive") === "on",
  };
  const file = form.get("image");
  // Gambar disimpan paling akhir, setelah semua input lolos validasi
  values.image = file && typeof file !== "string" && file.size ? await saveImage(file) : null;
  return values;
}
