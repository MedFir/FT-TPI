
import api from "./api";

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
  return api
    .get("/usuarios", {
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
      }
    })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener usuarios:", error);
      throw error;
    });
}

export function crearUsuario(usuario) {
  return api
    .post("/usuarios", usuario)
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al crear usuario:", error);
      throw error;
    });
}

export function actualizarUsuario(id, usuario) {
  return api
    .put(`/usuarios/${id}`, usuario)
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al actualizar usuario:", error);
      throw error;
    });
}

export function actualizarEstadoUsuario(id, eliminado) {
  return api
    .put(`/usuarios/estado/${id}`, { eliminado })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al actualizar el estado del usuario:", error);
      throw error;
    });
}

export function eliminarUsuario(id) {
  return api
    .delete(`/usuarios/${id}`)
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
