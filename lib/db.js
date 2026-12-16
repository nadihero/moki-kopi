import mysql from "mysql2/promise";
import { dbConfig } from "./db-config";

// Satu pool saja, termasuk saat hot reload di mode dev
export const db = (globalThis.mokiPool ??= mysql.createPool({
  ...dbConfig,
  connectionLimit: 10,
  timezone: "Z",
}));
