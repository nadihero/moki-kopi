"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import Form from "../Form";

export default function AddCashierForm() {
  const router = useRouter();

  async function createCashier(values, form) {
    await api("/api/admin/users", "POST", values);
    form.reset();
    router.refresh();
    return "Akun kasir berhasil dibuat";
  }

  return (
    <Form
      submit="Tambah akun kasir"
      onSubmit={createCashier}
      fields={[
        { label: "Nama kasir", name: "name", maxLength: 100, autoComplete: "name" },
        { label: "Email", name: "email", type: "email", maxLength: 190, autoComplete: "email" },
        {
          label: "Password awal",
          name: "password",
          type: "password",
          minLength: 8,
          maxLength: 72,
          autoComplete: "new-password",
        },
      ]}
    >
      <h2>Tambah kasir</h2>
      <p>Kasir dapat mengganti password awal melalui pengaturan akun.</p>
    </Form>
  );
}
