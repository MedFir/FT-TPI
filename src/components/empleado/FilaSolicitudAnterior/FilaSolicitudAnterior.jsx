import './FilaSolicitudAnterior.css'

// Fila compacta para mostrar una solicitud ya respondida o expulsada
export default function FilaSolicitudAnterior({ solicitud }) {
    return (
        <div className="notificacion-fila">
            <div className="notificacion-fila-info">
                <div className="notificacion-fila-titulo">{solicitud.nombre_negocio}</div>
                <div className="notificacion-fila-subtitulo">
                    {solicitud.nombre_vendedor} {solicitud.apellido_vendedor} · Vendedor · Te invitó
                    a trabajar en su negocio
                </div>
            </div>

            <div className="notificacion-fila-derecha">
                <span className={`notificacion-badge-${solicitud.estado}`}>
                    {solicitud.estado}
                </span>
            </div>
        </div>
    )
}
