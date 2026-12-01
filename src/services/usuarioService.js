import api from "./api";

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
    imagen_url: datos.imagen_url,
    dni: datos.dni,
    rol_id: datos.rol_id,
  };
}

export function actualizarUsuario(datosActualizados) {
  return api
    .put("/usuarios", datosActualizados)
    .then((resp) => {
      const usuarioGuardado = JSON.parse(localStorage.getItem("usuario") || "{}");
      const usuarioNuevo = { ...usuarioGuardado, ...datosActualizados };
      localStorage.setItem("usuario", JSON.stringify(usuarioNuevo));
      return resp.data;
    })
    .catch((error) => {
      const mensaje = error.response?.data?.error || "Error al actualizar usuario";
      throw new Error(mensaje);
    });
}