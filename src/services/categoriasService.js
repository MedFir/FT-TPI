import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

// Obtiene el listado paginado y filtrado de categorias
export function obtenerCategorias(pagina = 1, limit = 10, busqueda, orden) {
  return axios
    .get(`${API_URL}/categorias`, {
      params: { pagina, limit, busqueda, orden },
      headers: getAuthHeaders(),
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener categorías:", error);
      throw error;
    });
}

// Crea una nueva categoria
export function crearCategoria(nombre) {
  return axios
    .post(
      `${API_URL}/categorias`,
      { nombre },
      { headers: getAuthHeaders() }
    )
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al crear categoría:", error);
      throw error;
    });
}

// Actualiza el nombre de una categoria existente
export function actualizarCategoria(id, nombre) {
  return axios
    .put(
      `${API_URL}/categorias/${id}`,
      { nombre },
      { headers: getAuthHeaders() }
    )
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al actualizar categoría:", error);
      throw error;
    });
}

// Elimina una categoria por su id
export function eliminarCategoria(id) {
  return axios
    .delete(`${API_URL}/categorias/${id}`, {
      headers: getAuthHeaders(),
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al eliminar categoría:", error);
      throw error;
    });
}