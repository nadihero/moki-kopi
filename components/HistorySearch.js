"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function HistorySearch({ initialQuery, status }) {
  const router = useRouter();
  const searchTimer = useRef(null);
  const [query, setQuery] = useState(initialQuery);

  const navigateToQuery = useCallback((value) => {
    const params = new URLSearchParams();
    if (status !== "pending") params.set("status", status);
    if (value.trim()) params.set("q", value.trim());
    const search = params.toString();
    const href = search ? `/history?${search}` : "/history";

    if (`${window.location.pathname}${window.location.search}` !== href) {
      router.replace(href, { scroll: false });
    }
  }, [router, status]);

  useEffect(() => {
    searchTimer.current = window.setTimeout(() => navigateToQuery(query), 300);
    return () => window.clearTimeout(searchTimer.current);
  }, [query, navigateToQuery]);

  return (
    <form
      className="search history-search"
      action="/history"
      onSubmit={(event) => {
        event.preventDefault();
        window.clearTimeout(searchTimer.current);
        navigateToQuery(query);
      }}
    >
      <Icon name="search" />
      <input
        type="search"
        name="q"
        aria-label="Cari nomor pesanan atau nama menu"
        placeholder="Cari nomor pesanan atau nama menu..."
        maxLength={100}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button type="submit" className="btn-filter">
        Cari
      </button>
    </form>
  );
}
