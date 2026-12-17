import './PedidoTarjeta.css'

// Funciones auxiliares para formatear hora y total del pedido
// ej: "2026-12-05T12:00:00" -> "09:00"
function formatearHora(fechaStr) {
    if (!fechaStr) return ''
    const fecha = new Date(fechaStr)
    if (Number.isNaN(fecha.getTime())) return ''
    fecha.setHours(fecha.getHours() - 3)
    return fecha.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    })
}

// Función para calcular el total del pedido a partir de los detalles
function formatearTotal(detalles = []) {
    const total = detalles.reduce((acc, item) => acc + item.precio_unitario * item.cantidad, 0)
    return `$${total.toLocaleString('es-AR')}`
}

export default function PedidoTarjeta({
    pedido,
    textoBoton,
    varianteBoton = 'aceptar',
    textoRechazar,
    procesando = false,
    onAccion,
    onRechazar,
}) {
    // Obtener el nombre completo del cliente o un identificador si no hay nombre
    const nombreCliente =
        [pedido.cliente_nombre, pedido.cliente_apellido].filter(Boolean).join(' ') ||
        `Cliente #${pedido.cliente_id}`

    return (
        <div className="pedido-card">
            <div className="pedido-card__header">
                <div className="pedido-card__top">
                    <span className="pedido-card__id">#{pedido.id}</span>
                    <span className="pedido-card__hora">
                        {formatearHora(pedido.created_at || pedido.fecha)}
                    </span>
                </div>
                <div className="pedido-card__cliente">{nombreCliente}</div>
            </div>

            {/* Mostrar los productos del pedido o un mensaje si no hay ninguno */}
            <ul className="pedido-card__items">
                {(pedido.detalles || []).map((item, idx) => (
                    <li key={item.id || idx}>
                        {item.cantidad} x{' '}
                        {item.nombre || item.producto_nombre || `Producto #${item.producto_id}`}
                    </li>
                ))}
            </ul>

            <div className="pedido-card__total">{formatearTotal(pedido.detalles)}</div>

            {/* Botones de acción */}
            {textoBoton && onAccion && (
                <div className="pedido-card__botones">
                    {/* Botón principal de acción (aceptar o actualizar estado) */}
                    <button
                        type="button"
                        className={`pedido-card__btn pedido-card__btn--${varianteBoton}`}
                        disabled={procesando}
                        onClick={() => onAccion(pedido.id)}
                    >
                        {textoBoton}
                    </button>
                    {/* Botón de rechazo */}
                    {textoRechazar && onRechazar && (
                        <button
                            type="button"
                            className="pedido-card__btn pedido-card__btn--rechazar"
                            disabled={procesando}
                            onClick={() => onRechazar(pedido.id)}
                        >
                            {textoRechazar}
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}
