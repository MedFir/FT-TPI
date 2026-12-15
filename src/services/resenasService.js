import axios from "axios";
import { API_URL, getAuthHeaders, getUploadImageUrl } from "./api";

// Obtiene las reseñas paginadas desde la API y opcionalmente filtra por producto
export function obtenerResenas(productoId, pagina = 1, limit = 10) {
    const params = {
        pagina,
        limit,
        ...(productoId !== undefined && productoId !== null
            ? { producto_id: productoId }
            : {}),
    };

    return axios
        .get(`${API_URL}/resenas`, {
            headers: getAuthHeaders(),
            params,
        })
        .then((resp) => {
            const resenasNormalizadas = (resp.data?.data || []).map((resena) => ({
                ...resena,
                img_perfil: resena.img_perfil
                    ? getUploadImageUrl(resena.img_perfil)
                    : "/clientes/general/usuarioAvatar.png",
                img_comentario: resena.img_comentario
                    ? getUploadImageUrl(resena.img_comentario)
                    : null,
            }));

            return {
                ...resp.data,
                data: resenasNormalizadas,
            };
        })
        .catch((error) => {
            console.error("Error al obtener reseñas:", error);
            throw error;
        });
}

// Envía una nueva reseña al backend (JSON o FormData si incluye imagen)
export function crearResena(datosResena) {
    return axios
        .post(`${API_URL}/resenas`, datosResena, {
            headers: getAuthHeaders(),
        })
        .then((resp) => resp.data)
        .catch((error) => {
            const mensaje = error.response?.data?.error || "Error al crear la reseña";
            throw new Error(mensaje);
        });
}
