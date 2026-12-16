"use client";

import { useState } from "react";

// Form generik: kumpulkan nilai, kirim, tampilkan pesan
export default function Form({ fields, submit, onSubmit, children }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handle(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      setMessage((await onSubmit(Object.fromEntries(new FormData(form)), form)) ?? "");
    } catch (error) {
      setMessage(error.message);
    }
    setBusy(false);
  }

  return (
    <form className="panel form" onSubmit={handle}>
      {children}
      {fields.map(({ label, ...input }) => (
        <label key={input.name}>
          {label}
          <input required {...input} />
        </label>
      ))}
      <p className="message" role="status">
        {message}
      </p>
      <button type="submit" className="primary" disabled={busy}>
        {submit}
      </button>
    </form>
  );
}
