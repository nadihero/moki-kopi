// fetch JSON untuk komponen browser
export async function api(url, method, data) {
  const response = await fetch(url, {
    method,
    // FormData (upload) dikirim apa adanya, selain itu sebagai JSON
    headers: data && !(data instanceof FormData) ? { "Content-Type": "application/json" } : undefined,
    body: data instanceof FormData ? data : data ? JSON.stringify(data) : undefined,
  }).catch(() => {
    throw new Error("Tidak bisa menghubungi server");
  });
  // Sesi habis saat sedang memakai app
  if (response.status === 401 && !url.startsWith("/api/auth")) window.location.assign("/login");
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Permintaan gagal");
  return result;
}
