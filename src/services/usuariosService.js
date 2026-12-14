import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

// Obtiene el listado paginado y filtrado de usuarios
export function obtenerUsuarios(
  pagina = 1,
  limit = 10,
  busqueda,
  fechaDesde,
  fechaHasta,
  estado = "todos",
  ordenarPor = "nombre",
  orden = "ASC",
  rolId
) {
  return axios
    .get(`${API_URL}/usuarios`, {
      params: {
        pagina,
        limit,
        busqueda,
        fechaDesde,
        fechaHasta,
        estado,
        ordenarPor,
        orden,
        rol_id: rolId
      },
      headers: getAuthHeaders()
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener usuarios:", error);
      throw error;
    });
}

// Crea un nuevo usuario (soporta objeto JSON o FormData con imagen)
export function crearUsuario(usuario) {
  return axios
    .post(`${API_URL}/usuarios`, usuario, {
      headers: getAuthHeaders()
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al crear usuario:", error);
      throw error;
    });
}

// Actualiza los datos de un usuario existente
export function actualizarUsuario(id, usuario) {
  return axios
    .put(`${API_URL}/usuarios/${id}`, usuario, {
      headers: getAuthHeaders()
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al actualizar usuario:", error);
      throw error;
    });
}

// Cambia el estado activo/eliminado de un usuario
export function actualizarEstadoUsuario(id, eliminado) {
  return axios
    .put(
      `${API_URL}/usuarios/estado/${id}`,
      { eliminado },
      { headers: getAuthHeaders() }
    )
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al actualizar el estado del usuario:", error);
      throw error;
    });
}

// Elimina un usuario por su id
export function eliminarUsuario(id) {
  return axios
    .delete(`${API_URL}/usuarios/${id}`, {
      headers: getAuthHeaders()
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al eliminar usuario:", error);
      throw error;
    });
}

export default {
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  actualizarEstadoUsuario,
  eliminarUsuario
};