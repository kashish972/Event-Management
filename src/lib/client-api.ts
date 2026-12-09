export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data && (data.error || data.message)) || "Request failed";
    const error = new Error(message) as Error & { details?: unknown; status?: number };
    error.details = data?.details;
    error.status = res.status;
    throw error;
  }
  return data as T;
}
