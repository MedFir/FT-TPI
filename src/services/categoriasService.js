import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

export function obtenerCategorias(limit) {
  const params = limit ? { limit } : {};
  return axios
    .get(`${API_URL}/categorias`, {
      headers: getAuthHeaders(),
      params,
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener categorias:", error);
      throw error;
    });
}