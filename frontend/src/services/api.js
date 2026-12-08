const configuredBaseUrl =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const normalizedBaseUrl = configuredBaseUrl.replace(/\/+$/, "");
const apiBaseUrl = normalizedBaseUrl.endsWith("/api/v1")
  ? normalizedBaseUrl
  : `${normalizedBaseUrl}/api/v1`;

export async function apiRequest(
  path,
  { method = "GET", token, body } = {},
) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || `Request failed (${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export function extractList(payload, key) {
  const candidates = [
    payload,
    payload?.[key],
    payload?.data,
    payload?.data?.[key],
    payload?.results,
  ];
  const list = candidates.find(Array.isArray);
  if (!list) throw new Error(`The server response did not contain a ${key} list.`);
  return list;
}

export function extractRecord(payload, key) {
  const record = payload?.[key] || payload?.data?.[key] || payload?.data || payload;
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new Error(`The server response did not contain a ${key} record.`);
  }
  return record;
}
