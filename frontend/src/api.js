const BASE = import.meta.env.VITE_API_URL || "";

export async function api(path, method = "GET", body) {
  const token = JSON.parse(localStorage.getItem("user") || "null")?.token;
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const img = (u) => (u && u.startsWith("/") ? BASE + u : u);

export async function upload(file) {
  const token = JSON.parse(localStorage.getItem("user") || "null")?.token;
  const fd = new FormData();
  fd.append("image", file);
  const res = await fetch(`${BASE}/api/upload`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Upload failed");
  return data.url;
}
