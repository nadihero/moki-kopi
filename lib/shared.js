// Dipakai server (hitung harga asli) dan browser (tampilan)
export const SIZES = ["Small", "Large"];
export const WEIGHT = { Small: "200g", Large: "350g" }; // berat Large: asumsi
export const LARGE_EXTRA = 1000; // tambahan harga Large: asumsi
export const ORDER_TYPES = ["Delivery", "Dine in", "Take away"];
export const CATEGORIES = [
  ["ice-coffee", "Ice Coffee"],
  ["hot-coffee", "Hot Coffee"],
  ["non-coffee", "Non Coffee"],
  ["moki-snack", "Moki Snack"],
];

export const unitPrice = (price, size) => price + (size === "Large" ? LARGE_EXTRA : 0);

export const money = (value) =>
  `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value / 1000)}K`;
