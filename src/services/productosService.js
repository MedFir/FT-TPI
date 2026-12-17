import axios from "axios";
import { API_URL, getAuthHeaders, getUploadImageUrl } from "./api";

export function obtenerProductos(
  limit,
  busqueda,
  categoriaId,
  precioMin,
  precioMax,
  ordenarPor = "nombre",
  orden = "ASC"
) {
  const params = {
    ...(limit ? { limit } : {}),
    busqueda,
    categoria_id: categoriaId,
    precioMin,
    precioMax,
    ordenarPor,
    orden,
  };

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

export function obtenerProductosPorNegocio(negocioId) {
  return axios
    .get(`${API_URL}/productos`, {
      headers: getAuthHeaders(),
      params: { negocio_id: negocioId },
    })
    .then((resp) =>
      resp.data
        .filter((p) => Number(p.negocio_id) === Number(negocioId))
        .map((producto) => ({
          ...producto,
          imagen_url: getUploadImageUrl(producto.imagen_url),
        }))
    );
}

export function crearProducto(formData) {
  return axios
    .post(`${API_URL}/productos`, formData, {
      headers: {
        ...getAuthHeaders(),
      },
    })
    .then((resp) => resp.data);
}

export function actualizarProducto(id, formData) {
  return axios
    .put(`${API_URL}/productos/${id}`, formData, {
      headers: {
        ...getAuthHeaders(),
      },
    })
    .then((resp) => resp.data);
}

export function eliminarProducto(id) {
  return axios
    .delete(`${API_URL}/productos/${id}`, {
      headers: getAuthHeaders(),
    })
    .then((resp) => resp.data);
}