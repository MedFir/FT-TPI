import { useEffect, useState } from 'react'
import TarjetaSolicitudPendiente from '../../../../components/empleado/TarjetaSolicitudPendiente/TarjetaSolicitudPendiente'
import FilaSolicitudAnterior from '../../../../components/empleado/FilaSolicitudAnterior/FilaSolicitudAnterior'
import { obtenerSolicitudesEmpleado, responderSolicitudEmpleado } from '../../../../services/solicitudesService'
import './Notificaciones.css'

export default function Notificaciones() {
    const [solicitudes, setSolicitudes] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [procesandoId, setProcesandoId] = useState(null)

    // Carga todas las solicitudes del empleado al montar la vista
    useEffect(() => {
        cargarSolicitudes()
    }, [])

    async function cargarSolicitudes() {
        try {
            setCargando(true)
            setError('')
            const data = await obtenerSolicitudesEmpleado()
            setSolicitudes(Array.isArray(data) ? data : [])
        } catch (err) {
            setError(err.response?.data?.error || 'No se pudieron cargar las notificaciones')
        } finally {
            setCargando(false)
        }
    }

    // Acepta o rechaza una solicitud pendiente y actualiza el estado local
    async function manejarRespuesta(solicitud, respuesta) {
        try {
            // setProcesandoId evita que se aprete dos veces seguidas el boton de rechazar o acepatar.
            setProcesandoId(solicitud.id_solicitud)
            setError('')
            await responderSolicitudEmpleado(solicitud.id_negocio, respuesta)
            setSolicitudes((prev) =>
                prev.map((item) =>
                    item.id_solicitud === solicitud.id_solicitud
                        ? { ...item, estado: respuesta }
                        : item
                )
            )
        } catch (err) {
            setError(err.response?.data?.error || 'No se pudo procesar la respuesta')
        } finally {
            setProcesandoId(null)
        }
    }

    const pendientes = solicitudes.filter((s) => s.estado === 'pendiente')
    const anteriores = solicitudes.filter(
        (s) =>
            s.estado === 'aceptada' ||
            s.estado === 'rechazada' ||
            s.estado === 'expulsada'
    )

    return (
        <div className="notificaciones-contenedor">
            <h1 className="notificaciones-titulo">Notificaciones</h1>

            {/* Mostrar error */}
            {error && <div className="notificaciones-error">{error}</div>}

            {/* Mostrar cargando  //  Mostrar solicitudes pendientes o que no hay*/}
            {cargando ? (
                <div className="notificaciones-vacio">Cargando notificaciones...</div>
            ) : (
                <div className="notificaciones-contenido">
                    <div className="notificaciones-bloque">
                        <h2 className="notificaciones-subtitulo">Solicitudes pendientes</h2>

                        {pendientes.length === 0 ? (
                            <div className="notificaciones-vacio">
                                No tienes invitaciones pendientes en este momento.
                            </div>
                        ) : (
                            <div className="notificaciones-grid">
                                {pendientes.map((solicitud) => (
                                    <TarjetaSolicitudPendiente
                                        key={solicitud.id_solicitud}
                                        solicitud={solicitud}
                                        procesando={procesandoId === solicitud.id_solicitud}
                                        onResponder={manejarRespuesta}
                                    />
                                ))}
                            </div>
                        )}
                    </div>


                    {/* Mostrar historial de solicitudes respondidas o expulsiones */}
                    <div className="notificaciones-bloque">
                        <h2 className="notificaciones-subtitulo">Solicitudes anteriores</h2>

                        {anteriores.length === 0 ? (
                            <div className="notificaciones-vacio">
                                Todavía no tienes solicitudes anteriores.
                            </div>
                        ) : (
                            <div className="notificaciones-lista">
                                {anteriores.map((solicitud) => (
                                    <FilaSolicitudAnterior
                                        key={solicitud.id_solicitud}
                                        solicitud={solicitud}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
