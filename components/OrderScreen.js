"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import {
  CATEGORIES,
  ORDER_TYPES,
  SIZES,
  WEIGHT,
  money,
  unitPrice,
} from "@/lib/shared";
import Icon from "./Icon";
import Profile from "./Profile";

const SORTS = [
  ["default", "Filter"],
  ["cheap", "Termurah"],
  ["expensive", "Termahal"],
];
const MAX_QTY = 99;

function ProductCard({ product, hidden, cart, onAdd }) {
  const [size, setSize] = useState("Small");
  const [qty, setQty] = useState(1);
  const added = cart.some(
    (i) => i.productId === product.id && i.size === size && i.qty === qty,
  );

  return (
    <article className="card" hidden={hidden}>
      <div className="thumb">
        <img src={product.image} alt={product.name} />
      </div>
      <div className="card-body">
        <h2>
          {product.name} <span>{money(product.price)}</span>
        </h2>
        <p>{product.description}</p>
        <div className="sizes">
          Size
          {SIZES.map((s) => (
            <button
              type="button"
              key={s}
              className={s === size ? "active" : ""}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="card-footer">
        <div className="stepper">
          <button
            type="button"
            aria-label="Decrease"
            onClick={() => setQty(Math.max(1, qty - 1))}
          >
            −
          </button>
          <output>{qty}</output>
          <button
            type="button"
            aria-label="Increase"
            onClick={() => setQty(Math.min(MAX_QTY, qty + 1))}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className={`add ${added ? "added" : ""}`}
          onClick={() => onAdd(product.id, size, qty)}
        >
          {added ? "Added to cart" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}

export default function OrderScreen({ user, products }) {
  const router = useRouter();
  const [category, setCategory] = useState(CATEGORIES[0][0]);
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState(0);
  const [orderType, setOrderType] = useState(ORDER_TYPES[0]);
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState("");
  const timer = useRef();
  const storageKey = `moki-cart-${user.id}`;

  // Keranjang disimpan di browser supaya tidak hilang saat pindah halaman
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) {
        setCart(
          saved.filter((i) => products.some((p) => p.id === i.productId)),
        );
      }
    } catch {}
    setLoaded(true);
  }, [storageKey, products]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {}
  }, [cart, loaded, storageKey]);

  const same = (a, b) => a.productId === b.productId && a.size === b.size;

  function add(productId, size, qty) {
    const item = { productId, size, qty };
    setCart((current) =>
      current.some((i) => same(i, item))
        ? current.map((i) => (same(i, item) ? item : i))
        : [...current, item],
    );
  }

  function step(item, delta) {
    setCart((current) =>
      current
        .map((i) =>
          same(i, item) ? { ...i, qty: Math.min(MAX_QTY, i.qty + delta) } : i,
        )
        .filter((i) => i.qty > 0),
    );
  }

  function showToast(message) {
    setToast(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2500);
  }

  async function checkout() {
    setSending(true);
    try {
      const order = await api("/api/orders", "POST", {
        orderType,
        items: cart,
      });
      setCart([]);
      showToast(
        `Pesanan #${order.id} (${orderType}) dibuat: ${money(order.total)}`,
      );
      router.refresh(); // perbarui badge History
    } catch (error) {
      showToast(error.message);
    } finally {
      setSending(false);
    }
  }

  const lines = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      ...item,
      product,
      amount: unitPrice(product.price, item.size) * item.qty,
    };
  });
  const total = lines.reduce((sum, l) => sum + l.amount, 0);

  const ordered = [...products];
  if (sort)
    ordered.sort((a, b) =>
      sort === 1 ? a.price - b.price : b.price - a.price,
    );
  const categoryLabel = CATEGORIES.find(([value]) => value === category)[1];
  const visible = ordered.filter(
    (p) =>
      p.category === category &&
      p.name.toLowerCase().includes(keyword.trim().toLowerCase()),
  );

  function cycleCategory() {
    const currentIndex = CATEGORIES.findIndex(([value]) => value === category);
    setCategory(CATEGORIES[(currentIndex + 1) % CATEGORIES.length][0]);
  }

  return (
    <>
      <header className="topbar">
        <div className="search">
          <Icon name="search" />
          <input
            type="search"
            placeholder="Search..."
            aria-label="Search menu"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button
            type="button"
            className="btn-filter"
            onClick={() => setSort((sort + 1) % SORTS.length)}
          >
            <Icon name="filter" />
            {SORTS[sort][1]}
          </button>
        </div>
        <button
          type="button"
          className="btn-category"
          aria-label={`Ganti kategori. Kategori saat ini: ${categoryLabel}`}
          onClick={cycleCategory}
        >
          <Icon name="filter" />
          {categoryLabel}
        </button>
      </header>

      <Profile user={user} />

      <main className="content order-content">
        <h1>{categoryLabel} menu</h1>
        <div className="grid">
          {/* Semua kartu tetap ter-mount supaya pilihan ukuran & jumlah tidak reset */}
          {ordered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              hidden={!visible.includes(product)}
              cart={cart}
              onAdd={add}
            />
          ))}
        </div>
        {visible.length === 0 && (
          <p className="empty">Belum ada menu yang cocok.</p>
        )}
      </main>

      <aside className="cart">
        <div className="cart-head">
          <h2>Cart</h2>
          <span>New order</span>
        </div>
        <div className="pills order-type">
          {ORDER_TYPES.map((type) => (
            <button
              type="button"
              key={type}
              className={type === orderType ? "active" : ""}
              onClick={() => setOrderType(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <ul id="cart-list">
          {lines.length === 0 && (
            <li className="cart-empty">Keranjang masih kosong</li>
          )}
          {lines.map((line) => (
            <li className="cart-item" key={`${line.productId}-${line.size}`}>
              <div className="thumb">
                <img src={line.product.image} alt="" />
              </div>
              <div className="cart-info">
                <h3>{line.product.name}</h3>
                <small>
                  {line.size} • {WEIGHT[line.size]}
                </small>
                <div className="cart-row">
                  <span>{money(line.amount)}</span>
                  <div className="stepper">
                    <button
                      type="button"
                      aria-label="Decrease"
                      onClick={() => step(line, -1)}
                    >
                      −
                    </button>
                    <output>{line.qty}</output>
                    <button
                      type="button"
                      aria-label="Increase"
                      onClick={() => step(line, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <dl className="summary">
          <div>
            <dt>Items</dt>
            <dd>{money(total)}</dd>
          </div>
          <div className="total">
            <dt>Total</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="checkout"
          disabled={!cart.length || sending}
          onClick={checkout}
        >
          {sending ? "Memproses..." : "Place an order"}
        </button>
      </aside>

      <div className={`toast ${toast ? "show" : ""}`} role="status">
        {toast}
      </div>
    </>
  );
}
