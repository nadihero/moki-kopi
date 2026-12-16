import { readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { dbConfig } from "../lib/db-config.js";

const db = await mysql.createConnection({
  ...dbConfig,
  multipleStatements: true,
});

await db.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));

// Upgrade dari v1: tambahkan kolom role tanpa menghapus data
const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'role'");
if (!columns.length) {
  await db.query("ALTER TABLE users ADD role ENUM('customer','admin') NOT NULL DEFAULT 'customer' AFTER password_hash");
}

const [paymentColumns] = await db.query("SHOW COLUMNS FROM orders LIKE 'payment_method'");
if (!paymentColumns.length) {
  await db.query("ALTER TABLE orders ADD payment_method ENUM('cash','transfer') DEFAULT NULL AFTER status");
}

await db.query(
  "ALTER TABLE products MODIFY category ENUM('coffee','non-coffee','food','snack','dessert','ice-coffee','hot-coffee','moki-snack') NOT NULL",
);
await db.query(
  `UPDATE products
   SET category = CASE
     WHEN category = 'coffee' AND id IN (
       'ice-americano', 'americano-berry', 'americano-peach', 'es-kopi-susu',
       'ice-aren', 'ice-pandan', 'butterscotch', 'caramel-macchiato',
       'vanilla', 'sea-salt-caramel', 'hazelnut'
     ) THEN 'ice-coffee'
     WHEN category = 'coffee' THEN 'hot-coffee'
     WHEN category IN ('food', 'snack', 'dessert') THEN 'moki-snack'
     ELSE category
   END
   WHERE category IN ('coffee', 'food', 'snack', 'dessert')`,
);
await db.query(
  "ALTER TABLE products MODIFY category ENUM('ice-coffee','hot-coffee','non-coffee','moki-snack') NOT NULL",
);

const products = [
  ["cappuccino", "Cappuccino", "hot-coffee", "The combination of coffee, milk, and palm sugar makes this drink have a delicious", 10000],
  ["latte", "Coffee Latte", "hot-coffee", "This caffe latte or coffee latte is one of the popular types of milk coffee", 12000],
  ["americano", "Americano", "hot-coffee", "Americano coffee is espresso drinks combined with hot water", 10000],
  ["v60", "V60", "hot-coffee", "The V60 technique is one of the most used techniques by barista.", 20000],
];
for (const [i, [id, name, category, description, price]] of products.entries()) {
  // INSERT IGNORE: aman dijalankan ulang, menu yang sudah diubah tidak ditimpa
  await db.execute(
    "INSERT IGNORE INTO products (id, name, category, description, price, image, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, name, category, description, price, `/assets/${id}.png`, i],
  );
}

await db.execute("INSERT IGNORE INTO users (name, email, password_hash) VALUES (?, ?, ?)", [
  "Rahmat",
  "mokirahmat@gmail.com",
  await bcrypt.hash("password123", 12),
]);

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD ?? "";
if (adminEmail && adminPassword.length >= 8) {
  // Akun yang sudah ada tidak diubah, supaya email milik orang lain tidak otomatis jadi admin
  const [result] = await db.execute(
    "INSERT IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    ["Admin", adminEmail, await bcrypt.hash(adminPassword, 12)],
  );
  console.log(result.affectedRows ? `Admin dibuat: ${adminEmail}` : `Akun ${adminEmail} sudah ada, tidak diubah`);
} else {
  console.log("Admin tidak dibuat: isi ADMIN_EMAIL dan ADMIN_PASSWORD (min. 8 karakter) di .env");
}

await db.end();
console.log("Database siap. Login demo: mokirahmat@gmail.com / password123");
