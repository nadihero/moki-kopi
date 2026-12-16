"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";

export default function OrderActions({ id }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const cancelDialogRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [modalOpen, setModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const cancelDialog = cancelDialogRef.current;
    if (modalOpen && dialog && !dialog.open) dialog.showModal();
    if (!modalOpen && dialog?.open) dialog.close();
    if (cancelModalOpen && cancelDialog && !cancelDialog.open) cancelDialog.showModal();
    if (!cancelModalOpen && cancelDialog?.open) cancelDialog.close();
  }, [modalOpen, cancelModalOpen]);

  async function update(status, selectedPaymentMethod) {
    setBusy(true);
    setError("");
    try {
      await api(`/api/orders/${id}`, "PATCH", { status, paymentMethod: selectedPaymentMethod });
      setModalOpen(false);
      setCancelModalOpen(false);
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="actions">
      {error && !modalOpen && !cancelModalOpen && <span className="message">{error}</span>}
      <button
        type="button"
        className="primary"
        disabled={busy}
        onClick={() => {
          setError("");
          setModalOpen(true);
        }}
      >
        Proses
      </button>
      <button
        type="button"
        className="ghost"
        disabled={busy}
        onClick={() => {
          setError("");
          setCancelModalOpen(true);
        }}
      >
        Batalkan
      </button>
      <dialog
        ref={dialogRef}
        className="payment-modal"
        aria-labelledby={`payment-title-${id}`}
        onCancel={(event) => {
          event.preventDefault();
          setModalOpen(false);
        }}
      >
        <h2 id={`payment-title-${id}`}>Pilih metode pembayaran</h2>
        <p>Pesanan akan ditandai selesai setelah dikonfirmasi.</p>
        <fieldset className="payment-options" disabled={busy}>
          <legend>Metode pembayaran</legend>
          <label>
            <input
              type="radio"
              name={`payment-${id}`}
              value="cash"
              checked={paymentMethod === "cash"}
              onChange={() => setPaymentMethod("cash")}
            />
            Cash
          </label>
          <label>
            <input
              type="radio"
              name={`payment-${id}`}
              value="transfer"
              checked={paymentMethod === "transfer"}
              onChange={() => setPaymentMethod("transfer")}
            />
            Transfer
          </label>
        </fieldset>
        {error && <p className="message" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="ghost" disabled={busy} onClick={() => setModalOpen(false)}>
            Kembali
          </button>
          <button type="button" className="primary" disabled={busy} onClick={() => update("completed", paymentMethod)}>
            {busy ? "Memproses..." : "Konfirmasi"}
          </button>
        </div>
      </dialog>
      <dialog
        ref={cancelDialogRef}
        className="payment-modal"
        aria-labelledby={`cancel-title-${id}`}
        onCancel={(event) => {
          event.preventDefault();
          setCancelModalOpen(false);
        }}
      >
        <h2 id={`cancel-title-${id}`}>Batalkan pesanan?</h2>
        <p>Pesanan yang dibatalkan tidak dapat diproses kembali.</p>
        {error && <p className="message" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="ghost" disabled={busy} onClick={() => setCancelModalOpen(false)}>
            Kembali
          </button>
          <button type="button" className="danger" disabled={busy} onClick={() => update("cancelled")}>
            {busy ? "Memproses..." : "Ya, batalkan"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
