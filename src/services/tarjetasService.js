import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

function normalizarTarjeta(tarjeta) {
  return {
    ...tarjeta,
    ultimos_digitos:
      tarjeta.ultimos_digitos ?? String(tarjeta.digitos ?? "").slice(-4),
    predeterminada: Boolean(tarjeta.predeterminada),
  };
}

export function obtenerTarjetas() {
  return axios
    .get(`${API_URL}/tarjetas`, {
      headers: getAuthHeaders(),
    })
    .then((resp) => resp.data.map(normalizarTarjeta))
    .catch((error) => {
      console.error("Error al obtener tarjetas:", error);
      throw error;
    });
}

export function crearTarjeta(datos) {
  return axios
    .post(`${API_URL}/tarjetas`, datos, {
      headers: getAuthHeaders(),
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al crear tarjeta:", error);
      throw error;
    });
}

export function eliminarTarjeta(id) {
  return axios
    .delete(`${API_URL}/tarjetas/${id}`, {
      headers: getAuthHeaders(),
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al eliminar tarjeta:", error);
      throw error;
    });
}
