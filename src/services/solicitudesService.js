import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";


//Vendedor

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


// Empleado

// Obtiene las solicitudes de empleo (pendientes, aceptadas, rechazadas y expulsadas) del empleado
export function obtenerSolicitudesEmpleado() {
  return axios
    .get(`${API_URL}/usuarios/empleados/solicitudes`, {
      headers: getAuthHeaders()
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al obtener solicitudes del empleado:", error);
      throw error;
    });
}
// Obtiene las solicitudes enviadas por el vendedor para un negocio
export function obtenerSolicitudesPorNegocio(idNegocio) {
  return axios
    .get(`${API_URL}/usuarios/empleados/solicitudes/${idNegocio}`, {
      headers: getAuthHeaders()
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al obtener solicitudes del negocio:", error);
      throw error;
    });
}
// Responde una solicitud de empleo (aceptada o rechazada)
export function responderSolicitudEmpleado(idNegocio, respuesta) {
  return axios
    .put(
      `${API_URL}/usuarios/empleados/respuesta`,
      { id_negocio: idNegocio, respuesta },
      { headers: getAuthHeaders() }
    )
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al responder solicitud:", error);
      throw error;
    });
}

export default {
  enviarSolicitudEmpleado,
  obtenerSolicitudesEmpleado,
  obtenerSolicitudesPorNegocio,
  responderSolicitudEmpleado
};
