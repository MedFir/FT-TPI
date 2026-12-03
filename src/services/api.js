export const URL = "http://localhost:3000";
export const API_URL = `${URL}/api`;

export function getUploadImageUrl(imagePath) {
  if (typeof imagePath !== "string" || !imagePath) return imagePath;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const normalizedPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return normalizedPath.startsWith("/uploads/")
    ? `${URL}${normalizedPath}`
    : imagePath;
}

export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}