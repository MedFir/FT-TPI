import api from "./api";

export function loginUsuario(email, password) {
  return api
    .post("/usuarios/login", { email, password })
    .then((resp) => {
      const { token, user } = resp.data;
      localStorage.setItem("token", token);
      localStorage.setItem("usuario", JSON.stringify(user));
      return resp.data;
    })
    .catch((error) => {
      const mensaje = error.response?.data?.error || "Error al iniciar sesión";
      throw new Error(mensaje);
    });
}

export function registrarUsuario(datosUsuario) {
  const formData = new FormData();
  formData.append("nombre", datosUsuario.nombre);
  formData.append("apellido", datosUsuario.apellido);
  formData.append("dni", datosUsuario.dni);
  formData.append("email", datosUsuario.email);
  formData.append("fecha_nacimiento", datosUsuario.fecha_nacimiento);
  formData.append("password", datosUsuario.password);
  formData.append("rol_id", String(datosUsuario.rol_id));
  if (datosUsuario.imagen) {
    formData.append("imagen", datosUsuario.imagen);
  }

  return api
    .post("/usuarios", formData)
    .then((resp) => resp.data)
    .catch((error) => {
      const mensaje = error.response?.data?.error || "Error al registrar usuario";
      throw new Error(mensaje);
    });
}

export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}

export function obtenerUsuarioActual() {
  const usuario = localStorage.getItem("usuario");
  return usuario ? JSON.parse(usuario) : null;
}