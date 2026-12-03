import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

export function obtenerProductos() {
  return axios
    .get(`${API_URL}/productos`, { headers: getAuthHeaders() })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener productos:", error);
      throw error;
    });
}