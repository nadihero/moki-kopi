import OrderScreen from "@/components/OrderScreen";
import { requireUser } from "@/lib/auth";
import { getProducts } from "@/lib/data";

export default async function OrderPage() {
  const user = await requireUser();
  return <OrderScreen user={user} products={await getProducts()} />;
}
