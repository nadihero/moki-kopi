import Sidebar from "@/components/Sidebar";
import { requireUser } from "@/lib/auth";
import { countOrders } from "@/lib/data";

export default async function MainLayout({ children }) {
  const user = await requireUser();
  return (
    <div className="app">
      <Sidebar orderCount={await countOrders(user.id)} isAdmin={user.role === "admin"} />
      {children}
    </div>
  );
}
