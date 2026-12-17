import axios from "axios";
import { API_URL, getAuthHeaders, getUploadImageUrl } from "./api";

// Obtiene los datos del usuario desde localStorage y completa la url de su imagen
export default function obtenerUsuario() {
  const usuarioGuardado = localStorage.getItem("usuario");
  if (!usuarioGuardado) return null;

  const datos = JSON.parse(usuarioGuardado);

  return {
    id: datos.id,
    nombre: datos.nombre,
    apellido: datos.apellido,
    email: datos.email,
    fecha_nacimiento: datos.fecha_nacimiento,
    imagen_url: getUploadImageUrl(datos.imagen_url),
    dni: datos.dni,
    rol_id: datos.rol_id,
  };
}

// Envia los datos editados del usuario al backend y normaliza la nueva imagen si llega
export function actualizarUsuario(datosActualizados) {
  return axios
    .put(`${API_URL}/usuarios`, datosActualizados, { headers: getAuthHeaders() })
    .then((resp) => ({
      ...resp.data,
      ...(resp.data?.imagen_url
        ? { imagen_url: getUploadImageUrl(resp.data.imagen_url) }
        : {}),
    }))
    .catch((error) => {
      const mensaje = error.response?.data?.error || "Error al actualizar usuario";
      throw new Error(mensaje);
    });
}