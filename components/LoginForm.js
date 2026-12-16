"use client";

import { api } from "@/lib/client";
import Form from "./Form";

export default function LoginForm() {
  const fields = [
    { label: "Email", name: "email", type: "email", autoComplete: "email" },
    {
      label: "Password",
      name: "password",
      type: "password",
      autoComplete: "current-password",
    },
  ];

  async function onSubmit(values) {
    await api("/api/auth/login", "POST", values);
    window.location.assign("/");
  }

  return (
    <div className="login-box">
      <Form fields={fields} submit="Masuk" onSubmit={onSubmit}>
        <h1>MOKI.KOPI</h1>
      </Form>
    </div>
  );
}
