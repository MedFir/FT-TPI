import axios from "axios";
import { API_URL, getAuthHeaders, getUploadImageUrl } from "./api";

export function obtenerProductos() {
  return axios
    .get(`${API_URL}/productos`, { headers: getAuthHeaders() })
    .then((resp) => {
      return resp.data.map((producto) => ({
        ...producto,
        imagen_url: getUploadImageUrl(producto.imagen_url),
      }));
    })
    .catch((error) => {
      console.error("Error al obtener productos:", error);
      throw error;
    });
}