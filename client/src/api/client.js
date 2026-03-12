const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getStoredToken = () =>
  localStorage.getItem("taka_token") || sessionStorage.getItem("taka_token");

export const apiFetch = async (path, options = {}) => {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    const message =
      err && err.name === "TypeError"
        ? `Cannot reach API at ${API_URL}. Is the server running?`
        : "Network error while contacting the server.";
    throw new Error(message);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body.message || "Request failed";
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
};
