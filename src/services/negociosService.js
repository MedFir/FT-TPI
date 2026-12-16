import axios from 'axios';
import { API_URL, getAuthHeaders, getUploadImageUrl } from "./api";

function normalizarNegocio(negocio) {
  return {
    ...negocio,
    imagen_url: getUploadImageUrl(negocio.imagen_url),
    horarios: negocio.horarios ?? [],
  };
}

export function obtenerNegocios(limit, userVendedor) {
  const params = {};
  if (limit) params.limit = limit;
  if (userVendedor) params.user_vendedor = userVendedor;
  return axios
    .get(`${API_URL}/negocios`, {
      headers: getAuthHeaders(),
      params,
    })
    .then((resp) => resp.data.map(normalizarNegocio))
    .catch((error) => {
      console.error("Error al obtener negocios:", error);
      throw error;
    });
}

// Obtengo solo un negocio
export function getNegocioById(id) {
  return axios
    .get(`${API_URL}/negocios/${id}`, { headers: getAuthHeaders() })
    .then((resp) => normalizarNegocio(resp.data))
    .catch((error) => {
      console.error("Error al obtener el negocio:", error);
      throw error;
    });
}


const DIAS_SEMANA = ['D', 'L', 'MA', 'MI', 'J', 'V', 'S']
//Retorna un boleano dependiendo si el negocio esta abierto y:
// "Cerrado hoy" si 'no abre hoy' o:
// "Abierto/Cerrado hasta las [hora de apertura]"
export function obtenerEstadoHorarioNegocio(negocio) {
    
    const fecha = new Date()

    if (!negocio || !Array.isArray(negocio.horarios)) {
        console.error("Negocio invalido");
        return { abierto: false, texto: 'Cerrado' }
    }

    //Convierto la hora a minutos ej: "14:30:00" a "870"
    const aMinutos = (horaStr) => {
        const [hora, minutos] = horaStr.split(':').map(Number)
        return hora * 60 + minutos
    }

    //Simplifico hora. Ej:
    //"09:00:00" a "9 h"
    //"23:59:00" a "23:59 h"
    const formatearHoraCorta = (horaStr) => {
        const [hora, minutos] = horaStr.split(':')
        return minutos === '00' ? `${Number(hora)} h` : `${Number(hora)}:${minutos} h`
    }

    const diaActual = DIAS_SEMANA[fecha.getDay()]
    const minutosActuales = fecha.getHours() * 60 + fecha.getMinutes()

    const horariosHoy = negocio.horarios.filter(
        (h) => h.dia === diaActual && h.activo && h.horario_apertura && h.horario_clausura
    )

    if (horariosHoy.length === 0) {
        console.error("No hay horarios para hoy definidos");
        return { abierto: false, texto: 'Cerrado hoy' }
    }

    const turnoAbierto = horariosHoy.find((h) => {
        const apertura = aMinutos(h.horario_apertura)
        const clausura = aMinutos(h.horario_clausura)
        if (apertura === clausura) return false
        //Verifica si el negocio tiene un horario de apertura y clausula de madgrugada ej abre 20:00 y cierra 05:00 del siguiente dia.
        //Retorna correctamente si esta abierto en ese caso
        if (clausura < apertura) {
            return minutosActuales >= apertura || minutosActuales < clausura
        }
        //Verifico si el negocio esta abierto con un horario normal de apertura y clausula el mismo dia
        return minutosActuales >= apertura && minutosActuales < clausura
    })

    if (turnoAbierto) {
        return {
            abierto: true,
            texto: `Abierto hasta las ${formatearHoraCorta(turnoAbierto.horario_clausura)}`,
        }
    }

    //Encuentro el proximo horario de apertura y lo muestro si ahora esta cerrado
    const proximoTurno = horariosHoy.find((h) => aMinutos(h.horario_apertura) > minutosActuales) || horariosHoy[0]
    return {
        abierto: false,
        texto: `Cerrado; abre a las ${formatearHoraCorta(proximoTurno.horario_apertura)}`,
    }
}

//Solo retorna true o false si esta abierto el negocio cuando se llame a la funcion
export function negocioEstaAbierto(negocio) {
    return obtenerEstadoHorarioNegocio(negocio).abierto
}







//Vendedores:

export function obtenerUbicacionesNegocios(negocioId) {
  const params = negocioId ? { negocio_id: negocioId } : {};
  return axios
    .get(`${API_URL}/ubicacionesNegocios`, {
      headers: getAuthHeaders(),
      params,
    })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al obtener ubicaciones de negocios:", error);
      throw error;
    });
}

export function crearNegocio(datos) {
  return axios
    .post(`${API_URL}/negocios`, datos, { headers: getAuthHeaders() })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al crear negocio:", error);
      throw error;
    });
}

export function actualizarNegocio(id, datos) {
  return axios
    .put(`${API_URL}/negocios/${id}`, datos, { headers: getAuthHeaders() })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al actualizar negocio:", error);
      throw error;
    });
}

export function eliminarNegocio(id) {
  return axios
    .delete(`${API_URL}/negocios/${id}`, { headers: getAuthHeaders() })
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al eliminar negocio:", error);
      throw error;
    });
}

export function modificarHorarioNegocio(negocioId, horario_apertura, horario_clausura) {
  return axios
    .put(
      `${API_URL}/horarios/modificarHorario/${negocioId}`,
      { horario_apertura, horario_clausura },
      { headers: getAuthHeaders() }
    )
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al modificar horario del negocio:", error);
      throw error;
    });
}

export function modificarDiaNegocio(negocioId, dia, activo) {
  return axios
    .put(
      `${API_URL}/horarios/modificarDia/${negocioId}`,
      { dia, activo },
      { headers: getAuthHeaders() }
    )
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al modificar día del negocio:", error);
      throw error;
    });
}
// Crea una nueva ubicacion de negocio pero si existe, la actualiza.
export function guardarUbicacionNegocio(negocioId, ubicacionId, datos) {
  const payload = { ...datos, negocio_id: negocioId };
  const peticion = ubicacionId
    ? axios.put(`${API_URL}/ubicacionesNegocios/${ubicacionId}`, payload, {
        headers: getAuthHeaders(),
      })
    : axios.post(`${API_URL}/ubicacionesNegocios`, payload, {
        headers: getAuthHeaders(),
      });

  return peticion
    .then((resp) => resp.data)
    .catch((error) => {
      console.error("Error al guardar ubicación del negocio:", error);
      throw error;
    });
}