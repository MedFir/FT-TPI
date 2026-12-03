export const URL = "http://localhost:3000";
export const API_URL = `${URL}/api`;

export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}