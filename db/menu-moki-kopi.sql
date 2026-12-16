-- Menu dari foto daftar harga MOKI.KOPI.
-- Harga dalam rupiah. Jalankan pada database yang sudah memiliki tabel products.
-- ID yang sudah ada akan diperbarui; produk lain yang tidak tercantum tidak dihapus.

INSERT INTO products (id, name, category, description, price, image, is_active, sort_order)
VALUES
  ('cappuccino', 'Cappuccino', 'hot-coffee', '', 15000, '/assets/cappuccino.png', TRUE, 10),
  ('latte', 'Caffe Latte', 'hot-coffee', '', 15000, '/assets/latte.png', TRUE, 11),
  ('americano', 'Americano', 'hot-coffee', '', 10000, '/assets/americano.png', TRUE, 12),
  ('kopi-susu', 'Moki Kopi / Kopi Susu', 'hot-coffee', '', 13000, '/assets/menu.png', TRUE, 13),
  ('aren-latte', 'Aren Latte', 'hot-coffee', '', 15000, '/assets/menu.png', TRUE, 14),
  ('caramel-latte', 'Caramel Latte', 'hot-coffee', '', 15000, '/assets/menu.png', TRUE, 15),
  ('hot-lemon-tea', 'Lemon Tea', 'hot-coffee', '', 13000, '/assets/menu.png', TRUE, 16),

  ('ice-americano', 'Ice Americano', 'ice-coffee', '', 13000, '/assets/menu.png', TRUE, 20),
  ('americano-berry', 'Americano Berry', 'ice-coffee', '', 15000, '/assets/menu.png', TRUE, 21),
  ('americano-peach', 'Americano Peach', 'ice-coffee', '', 15000, '/assets/menu.png', TRUE, 22),
  ('es-kopi-susu', 'Moki Kopi / Es Kopi Susu', 'ice-coffee', '', 15000, '/assets/menu.png', TRUE, 23),
  ('ice-aren', 'Ice Aren', 'ice-coffee', '', 20000, '/assets/menu.png', TRUE, 24),
  ('ice-pandan', 'Ice Pandan', 'ice-coffee', '', 20000, '/assets/menu.png', TRUE, 25),
  ('butterscotch', 'Butterscotch', 'ice-coffee', '', 25000, '/assets/menu.png', TRUE, 26),
  ('caramel-macchiato', 'Caramel Macchiato', 'ice-coffee', '', 25000, '/assets/menu.png', TRUE, 27),
  ('vanilla', 'Vanilla', 'ice-coffee', '', 20000, '/assets/menu.png', TRUE, 28),
  ('sea-salt-caramel', 'Sea Salt Caramel', 'ice-coffee', '', 20000, '/assets/menu.png', TRUE, 29),
  ('hazelnut', 'Hazelnut', 'ice-coffee', '', 20000, '/assets/menu.png', TRUE, 30),

  ('lotus-coffee', 'Lotus Coffee', 'non-coffee', '', 25000, '/assets/menu.png', TRUE, 31),
  ('strawberry-matcha', 'Strawberry Matcha', 'non-coffee', '', 25000, '/assets/menu.png', TRUE, 32),
  ('chocolate', 'Chocolate', 'non-coffee', '', 15000, '/assets/menu.png', TRUE, 33),
  ('matcha', 'Matcha', 'non-coffee', '', 20000, '/assets/menu.png', TRUE, 34),
  ('red-velvet', 'Red Velvet', 'non-coffee', '', 15000, '/assets/menu.png', TRUE, 35),
  ('taro', 'Taro', 'non-coffee', '', 15000, '/assets/menu.png', TRUE, 36),
  ('lemon-tea', 'Lemon Tea', 'non-coffee', '', 15000, '/assets/menu.png', TRUE, 37),
  ('lychee-tea', 'Lychee Tea', 'non-coffee', '', 15000, '/assets/menu.png', TRUE, 38),
  ('green-tea-thai-tea', 'Green Tea / Thai Tea', 'non-coffee', '', 15000, '/assets/menu.png', TRUE, 39),

  ('pisang-original', 'Pisang Original', 'moki-snack', '', 10000, '/assets/menu.png', TRUE, 40),
  ('kentang', 'Kentang', 'moki-snack', '', 10000, '/assets/menu.png', TRUE, 41),
  ('tela-tela', 'Tela-Tela', 'moki-snack', '', 10000, '/assets/menu.png', TRUE, 42)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  description = VALUES(description),
  price = VALUES(price),
  is_active = VALUES(is_active),
  sort_order = VALUES(sort_order);
