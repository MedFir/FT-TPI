//URL de backend para imagenes
export const URL = "http://localhost:3000";
//URL de API para cada ruta
export const API_URL = `${URL}/api`;

//Agrega URL al inicio de cada url de imagenes provenientes del backend cuando empiezan  por /uploads/
export function getUploadImageUrl(imagePath) {
  if (typeof imagePath !== "string" || !imagePath) return imagePath;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const normalizedPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return normalizedPath.startsWith("/uploads/")
    ? `${URL}${normalizedPath}`
    : imagePath;
}

//Pongo el token en el header/Authorization para que al importar esta funcion se evite sacar el token en cada serviciod
export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}