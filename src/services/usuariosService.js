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

// Obtiene los empleados vinculados a un negocio del vendedor
export function obtenerEmpleadosPorNegocio(idNegocio) {
  return axios
    .get(`${API_URL}/usuarios/empleados/${idNegocio}`, {
      headers: getAuthHeaders()
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al obtener empleados del negocio:", error);
      throw error;
    });
}

// Envia una solicitud de vinculacion a un empleado para un negocio
export function enviarSolicitudEmpleado(email, idNegocio) {
  return axios
    .post(
      `${API_URL}/usuarios/empleados/solicitud`,
      { email, id_negocio: idNegocio },
      { headers: getAuthHeaders() }
    )
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al enviar solicitud al empleado:", error);
      throw error;
    });
}

// Desvincula un empleado de un negocio del vendedor
export function desvincularEmpleado(email, idNegocio) {
  return axios
    .put(
      `${API_URL}/usuarios/empleados/desvincular`,
      { email, id_negocio: idNegocio },
      { headers: getAuthHeaders() }
    )
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al desvincular empleado:", error);
      throw error;
    });
}

export default {
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  actualizarEstadoUsuario,
  eliminarUsuario,
  obtenerEmpleadosPorNegocio,
  enviarSolicitudEmpleado,
  desvincularEmpleado
};