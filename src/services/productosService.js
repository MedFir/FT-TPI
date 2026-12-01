import api from "./api";
export function obtenerProductos() {
  return api
    .get("/productos")
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener productos:", error);
      throw error;
    });
}