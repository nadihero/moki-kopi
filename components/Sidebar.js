"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IoBasketOutline,
  IoBookmarksOutline,
  IoCafeOutline,
  IoPeopleOutline,
  IoSettingsOutline,
  IoStatsChartOutline,
} from "react-icons/io5";
import { api } from "@/lib/client";
import Icon from "./Icon";

export default function Sidebar({ orderCount, isAdmin }) {
  const pathname = usePathname();
  const links = isAdmin
    ? [
        ["/admin", "Ringkasan", IoStatsChartOutline],
        ["/admin/orders", "Pantau pesanan", IoBasketOutline],
        ["/admin/products", "Menu", IoCafeOutline],
        ["/admin/users", "Pengguna", IoPeopleOutline],
      ]
    : [
        ["/", "Order", IoBookmarksOutline],
        ["/history", "History", IoBasketOutline],
        ["/reports", "Laporan", IoStatsChartOutline],
        ["/settings", "Settings", IoSettingsOutline],
      ];

  async function logout() {
    await api("/api/auth/logout", "POST");
    window.location.assign("/login");
  }

  return (
    <aside className="sidebar">
      <Link href="/" className="logo">
        MOKI.KOPI
      </Link>
      <nav className="nav">
        {links.map(([href, label, NavIcon]) => {
          const active =
            pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <Link key={href} href={href} className={`nav-link ${active ? "active" : ""}`}>
              <NavIcon size={20} aria-hidden="true" />
              {label}
              {!isAdmin && href === "/history" && orderCount > 0 && <b className="badge">{orderCount}</b>}
            </Link>
          );
        })}
      </nav>
      <button type="button" className="nav-link logout" onClick={logout}>
        <Icon name="logout" />
        Log out
      </button>
    </aside>
  );
}
