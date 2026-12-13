import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

// Guarda en localStorage el id de la direccion elegida y notifica a la interfaz
export function guardarUbicacionSeleccionada(id) {
  localStorage.setItem("ubicacion_seleccionada_id", String(id));
  window.dispatchEvent(new Event("ubicacionSeleccionadaCambio"));
}

// Obtiene las ubicaciones del usuario y marca con seleccionada: true la guardada en localStorage
export function obtenerUbicaciones() {
  return axios
    .get(`${API_URL}/ubicacionesUsuarios`, {
      headers: getAuthHeaders(),
    })
    .then((resp) => {
      const ubicaciones = resp.data;
      if (ubicaciones.length === 0) return [];

      const idGuardado = Number(localStorage.getItem("ubicacion_seleccionada_id"));
      const existeGuardado = ubicaciones.some((u) => u.id === idGuardado);

      // Si no hay un id valido guardado, selecciona la primera direccion y la guarda
      const idActivo = existeGuardado ? idGuardado : ubicaciones[0].id;
      if (!existeGuardado) {
        guardarUbicacionSeleccionada(idActivo);
      }

      return ubicaciones.map((ubicacion) => ({
        ...ubicacion,
        seleccionada: ubicacion.id === idActivo,
      }));
    })
    .catch((error) => {
      console.error("Error al obtener ubicaciones:", error);
      throw error;
    });
}

// Crea una nueva ubicacion para el usuario autenticado
export function crearUbicacion(datos) {
  return axios
    .post(`${API_URL}/ubicacionesUsuarios`, datos, {
      headers: getAuthHeaders(),
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al crear ubicacion:", error);
      throw error;
    });
}

// Actualiza una ubicacion existente por id para el usuario autenticado
export function actualizarUbicacion(id, datos) {
  return axios
    .put(`${API_URL}/ubicacionesUsuarios/${id}`, datos, {
      headers: getAuthHeaders(),
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al actualizar ubicacion:", error);
      throw error;
    });
}