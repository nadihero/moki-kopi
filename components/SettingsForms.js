"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import Form from "./Form";

export default function SettingsForms({ user, activeSession }) {
  const router = useRouter();

  async function saveProfile(values) {
    await api("/api/profile", "PATCH", values);
    router.refresh();
    return "Profil tersimpan";
  }

  async function savePassword(values, form) {
    await api("/api/profile", "PUT", values);
    form.reset();
    return "Password diganti";
  }

  return (
    <div className="settings-grid">
      <Form
        submit="Simpan profil"
        onSubmit={saveProfile}
        fields={[
          { label: "Nama", name: "name", defaultValue: user.name, maxLength: 100 },
          { label: "Email", name: "email", type: "email", defaultValue: user.email },
        ]}
      >
        <h2>Profil</h2>
      </Form>
      <Form
        submit="Ganti password"
        onSubmit={savePassword}
        fields={[
          { label: "Password lama", name: "currentPassword", type: "password", autoComplete: "current-password" },
          { label: "Password baru", name: "newPassword", type: "password", minLength: 8, autoComplete: "new-password" },
        ]}
      >
        <h2>Password</h2>
      </Form>
      <section className="panel active-session">
        <div className="session-card-head">
          <div>
            <small>Sesi saat ini</small>
            <h2>Perangkat aktif</h2>
          </div>
          <span className={`session-indicator ${activeSession ? "active" : ""}`}>
            {activeSession ? "Aktif" : "Tidak tersedia"}
          </span>
        </div>
        {activeSession ? (
          <dl className="session-details">
            <div>
              <dt>Perangkat</dt>
              <dd>{activeSession.device}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>Digunakan untuk sesi ini</dd>
            </div>
            <div>
              <dt>Sesi berakhir</dt>
              <dd>{activeSession.expiresAt}</dd>
            </div>
          </dl>
        ) : (
          <p className="empty">Informasi sesi aktif tidak tersedia.</p>
        )}
      </section>
    </div>
  );
}
