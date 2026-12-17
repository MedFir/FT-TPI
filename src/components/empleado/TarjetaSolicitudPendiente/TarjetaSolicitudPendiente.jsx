import { getUploadImageUrl } from '../../../services/api'
import './TarjetaSolicitudPendiente.css'

// Tarjeta para mostrar una invitacion pendiente con acciones de aceptar o rechazar
export default function TarjetaSolicitudPendiente({
    solicitud,
    procesando,
    onResponder
}) {
    return (
        <div className="notificacion-tarjeta">
            <div className="notificacion-vendedor">
                Vendedor: {solicitud.nombre_vendedor} {solicitud.apellido_vendedor}
            </div>
            <p className="notificacion-descripcion">
                Te invita a trabajar como empleado en su negocio:
            </p>

            <div className="notificacion-negocio">
                <div className="notificacion-negocio-icono">
                    <img
                        src={getUploadImageUrl(solicitud.imagen_url)}
                        alt=""
                        className="notificacion-negocio-img"
                    />
                </div>
                <span className="notificacion-negocio-nombre">
                    {solicitud.nombre_negocio}
                </span>
            </div>

            <div className="notificacion-acciones">
                <button
                    type="button"
                    className="notificacion-btn-aceptar"
                    disabled={procesando}
                    onClick={() => onResponder(solicitud, 'aceptada')}
                >
                    Aceptar
                </button>
                <button
                    type="button"
                    className="notificacion-btn-rechazar"
                    disabled={procesando}
                    onClick={() => onResponder(solicitud, 'rechazada')}
                >
                    Rechazar
                </button>
            </div>
        </div>
    )
}
