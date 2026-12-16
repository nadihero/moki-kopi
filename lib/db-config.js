// Konfigurasi koneksi, dipakai app dan script setup
const host = process.env.DB_HOST || "127.0.0.1";

export const dbConfig = {
  host,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // MySQL 8 tanpa TLS butuh ini; hanya diizinkan untuk database di komputer sendiri
  allowPublicKeyRetrieval: ["127.0.0.1", "localhost", "::1"].includes(host),
  // Database di server lain: set DB_SSL=true
  ssl: process.env.DB_SSL === "true" ? {} : undefined,
};
