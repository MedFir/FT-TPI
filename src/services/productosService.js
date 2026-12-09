import axios from "axios";
import { API_URL, getAuthHeaders, getUploadImageUrl } from "./api";

export function obtenerProductos(limit) {
  const params = limit ? { limit } : {};
  return axios
    .get(`${API_URL}/productos`, {
      headers: getAuthHeaders(),
      params,
    })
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

export function getProductoById(id) {
  return axios
    .get(`${API_URL}/productos/${id}`, { headers: getAuthHeaders() })
    .then((resp) => ({
      ...resp.data,
      imagen_url: getUploadImageUrl(resp.data.imagen_url),
    }))
    .catch((error) => {
      console.error("Error al obtener producto:", error);
      throw error;
    });
}