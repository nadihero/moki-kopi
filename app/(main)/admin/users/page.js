import AdminShell from "@/components/admin/AdminShell";
import AddCashierForm from "@/components/admin/AddCashierForm";
import RoleSelect from "@/components/admin/RoleSelect";
import { getUsers } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export default async function AdminUsersPage() {
  const user = await requireAdmin();
  const users = await getUsers();

  return (
    <AdminShell user={user}>
      <div className="admin-users-grid">
        <AddCashierForm />
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Pesanan</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.orders}</td>
                  <td>
                    <RoleSelect id={row.id} role={row.role} self={row.id === user.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
