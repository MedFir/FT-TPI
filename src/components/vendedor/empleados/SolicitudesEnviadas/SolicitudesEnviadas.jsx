import { getUploadImageUrl } from '../../../../services/api'
import './SolicitudesEnviadas.css'

// Cuadro con el historial de solicitudes enviadas para el negocio seleccionado
export default function SolicitudesEnviadas({ solicitudes, cargando }) {
    return (
        <div className="solicitudes-enviadas">
            <div className="solicitudes-enviadas__header">
                <h2 className="solicitudes-enviadas__titulo">Solicitudes enviadas</h2>
            </div>

            {cargando && (
                <p className="solicitudes-enviadas__estado">Cargando solicitudes enviadas...</p>
            )}

            {!cargando && solicitudes.length === 0 && (
                <p className="solicitudes-enviadas__estado">
                    Todavía no enviaste solicitudes para este negocio.
                </p>
            )}

            {!cargando && solicitudes.length > 0 && (
                <div className="solicitudes-enviadas__lista">
                    {solicitudes.map((solicitud) => {
                        const nombreCompleto = `${solicitud.nombre} ${solicitud.apellido}`

                        return (
                            <div
                                key={solicitud.id_solicitud}
                                className="solicitudes-enviadas__fila"
                            >
                                <div className="solicitudes-enviadas__info">
                                    <div className="solicitudes-enviadas__avatar">
                                        <img
                                            src={getUploadImageUrl(solicitud.imagen_url)}
                                            alt={nombreCompleto}
                                            className="solicitudes-enviadas__avatar-img"
                                        />
                                    </div>
                                    <div className="solicitudes-enviadas__datos">
                                        <span className="solicitudes-enviadas__nombre">
                                            {nombreCompleto}
                                        </span>
                                        <span className="solicitudes-enviadas__email">
                                            {solicitud.email}
                                        </span>
                                    </div>
                                </div>

                                <span
                                    className={`solicitudes-enviadas__badge solicitudes-enviadas__badge--${solicitud.estado}`}
                                >
                                    {solicitud.estado}
                                </span>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
