"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export default function AdminOrderActions({ id }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function update(status) {
    if (status === "cancelled" && !window.confirm(`Batalkan order #${id}?`)) return;
    setBusy(true);
    setError("");
    try {
      await api(`/api/admin/orders/${id}`, "PATCH", { status });
    } catch (e) {
      setError(e.message);
    }
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="actions">
      {error && <span className="message">{error}</span>}
      <button type="button" className="ghost" disabled={busy} onClick={() => update("cancelled")}>
        Batalkan
      </button>
      <button type="button" className="primary" disabled={busy} onClick={() => update("completed")}>
        Selesai
      </button>
    </div>
  );
}
