import AdminShell from "@/components/admin/AdminShell";
import ProductManager from "@/components/admin/ProductManager";
import { getAllProducts } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export default async function AdminProductsPage() {
  const user = await requireAdmin();
  return (
    <AdminShell user={user}>
      <ProductManager products={await getAllProducts()} />
    </AdminShell>
  );
}
