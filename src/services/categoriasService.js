const categorias = [
  { id: "4", urlImagen: "../../../../categorias/images(2).webp", nombre: "Elemento 5" },
  { id: "3", urlImagen: "../../../../categorias/images(2).webp", nombre: "Elemento 4" },
  { id: "2", urlImagen: "../../../../categorias/images(2).webp", nombre: "Elemento 3" },
  { id: "5", urlImagen: "../../../../categorias/images(2).webp", nombre: "Elemento 6" },
  { id: "1", urlImagen: "../../../../categorias/images(2).webp", nombre: "Elemento 2" },
];

import api from "./api";

export function obtenerCategorias(pagina = 1, limit = 10, busqueda, orden) {
  return api
    .get("/categorias", { params: { pagina, limit, busqueda, orden } })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al obtener categorías:", error);
      throw error;
    });
}

export function crearCategoria(nombre) {
  return api
    .post("/categorias", { nombre })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al crear categoría:", error);
      throw error;
    });
}

export function actualizarCategoria(id, nombre) {
  return api
    .put(`/categorias/${id}`, { nombre })
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al actualizar categoría:", error);
      throw error;
    });
}

export function eliminarCategoria(id) {
  return api
    .delete(`/categorias/${id}`)
    .then((resp) => {
      return resp.data;
    })
    .catch((error) => {
      console.error("Error al eliminar categoría:", error);
      throw error;
    });
}

export default categorias;