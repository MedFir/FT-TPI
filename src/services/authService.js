import axios from "axios";
import { API_URL, getAuthHeaders } from "./api";

export function loginUsuario(email, password) {
  return axios
    .post(`${API_URL}/usuarios/login`, { email, password }, { headers: getAuthHeaders() })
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
  // datosUsuario debe tener: { nombre, apellido, dni, email, fecha_nacimiento, password, rol_id }
  return axios
    .post(`${API_URL}/usuarios`, datosUsuario, { headers: getAuthHeaders() })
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