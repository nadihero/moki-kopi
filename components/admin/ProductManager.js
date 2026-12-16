"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { CATEGORIES, money } from "@/lib/shared";
import Icon from "../Icon";

function ProductForm({ product, onDone, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products";
      await api(url, product ? "PATCH" : "POST", new FormData(event.currentTarget));
      onDone();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h2>{product ? `Edit ${product.name}` : "Menu baru"}</h2>
      <label>
        Nama
        <input name="name" required maxLength={100} defaultValue={product?.name} />
      </label>
      <label>
        Kategori
        <select name="category" defaultValue={product?.category ?? CATEGORIES[0][0]}>
          {CATEGORIES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Harga (Rp)
        <input name="price" type="number" required min={100} max={10000000} defaultValue={product?.price} />
      </label>
      <label>
        Deskripsi
        <textarea name="description" rows={3} maxLength={255} defaultValue={product?.description} />
      </label>
      <label>
        Gambar (PNG/JPG/WEBP, maks 2 MB)
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" />
      </label>
      <label className="check">
        <input name="isActive" type="checkbox" defaultChecked={product ? Boolean(product.isActive) : true} />
        Tampilkan di menu
      </label>
      {error && <p className="message">{error}</p>}
      <div className="actions">
        <button type="button" className="ghost" onClick={onCancel}>
          Batal
        </button>
        <button type="submit" className="primary" disabled={busy}>
          Simpan
        </button>
      </div>
    </form>
  );
}

export default function ProductManager({ products }) {
  const router = useRouter();
  // null = tertutup, "new" = tambah, atau produk yang diedit
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");

  function done() {
    setEditing(null);
    router.refresh();
  }

  async function remove(product) {
    if (!window.confirm(`Hapus ${product.name}?`)) return;
    try {
      await api(`/api/admin/products/${product.id}`, "DELETE");
      done();
    } catch (error) {
      window.alert(error.message);
    }
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const category = CATEGORIES.find(([value]) => value === product.category)?.[1] ?? product.category;
    return `${product.name} ${product.category} ${category}`
      .toLowerCase()
      .includes(normalizedQuery);
  });

  if (editing) {
    return (
      <div className="stack">
        <ProductForm
          product={editing === "new" ? null : editing}
          onDone={done}
          onCancel={() => setEditing(null)}
        />
      </div>
    );
  }

  return (
    <>
      <div className="product-toolbar">
        <button type="button" className="primary add-new" onClick={() => setEditing("new")}>
          + Tambah menu
        </button>
        <label className="search product-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Cari produk"
            placeholder="Cari nama atau kategori menu..."
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Menu</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty">Tidak ada menu yang cocok.</td>
              </tr>
            ) : filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <span className="product-cell">
                    <img src={product.image} alt="" />
                    {product.name}
                  </span>
                </td>
                <td>{CATEGORIES.find(([value]) => value === product.category)?.[1]}</td>
                <td>{money(product.price)}</td>
                <td>{product.isActive ? "Aktif" : "Nonaktif"}</td>
                <td>
                  <button type="button" className="link" onClick={() => setEditing(product)}>
                    Edit
                  </button>
                  <button type="button" className="link danger" onClick={() => remove(product)}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
