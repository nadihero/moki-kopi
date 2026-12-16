"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

export default function RoleSelect({ id, role, self }) {
  const router = useRouter();

  async function change(event) {
    const next = event.target.value;
    if (window.confirm(`Ubah role menjadi ${next}?`)) {
      try {
        await api(`/api/admin/users/${id}`, "PATCH", { role: next });
      } catch (error) {
        window.alert(error.message);
      }
    }
    router.refresh();
  }

  return (
    <select value={role} onChange={change} disabled={self} aria-label="Role">
      <option value="customer">Kasir</option>
      <option value="admin">Owner</option>
    </select>
  );
}
