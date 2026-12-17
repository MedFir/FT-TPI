import './TicketPedido.css'
import { getUploadImageUrl } from '../../../../services/api.js'

// Convierte fecha en algo legible: de "2026-10-04T12:00:00" a "domingo 4 de octubre"
const formatoFecha = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
})
// Formato para precio, de "17000" a "17.000"
const formatoPrecio = new Intl.NumberFormat('es-AR')

export default function TicketPedido({ pedido, onSelect }) {
    // Calcula el precio total sumando el precio de todos los productos
    const total = pedido.detalles.reduce(
        (subtotal, item) => subtotal + item.precio_unitario * item.cantidad,
        0,
    )

    return (
        <div className="TicketPedido" onClick={onSelect}>
            <div className="TicketPedidoNegocio">
                <span className="TicketPedidoNegocioIcono">
                    <img
                        className="TicketPedidoNegocioImg"
                        src={getUploadImageUrl(pedido.negocio_imagen)}
                        alt={pedido.negocio_nombre}
                    />
                </span>
                <div className="TicketPedidoNegocioDatos">
                    <p className="TicketPedidoNombre">
                        {pedido.negocio_nombre}
                    </p>
                    <p className="TicketPedidoFecha">
                        {formatoFecha.format(new Date(pedido.created_at)).replace(',', '')}
                    </p>
                </div>
            </div>

            <div className="TicketPedidoTotal">
                <span>Total:</span>
                <span>$ {formatoPrecio.format(total)}</span>
            </div>

            <ul className="TicketPedidoProductos">
                {pedido.detalles.map((item) => (
                    <li className="TicketPedidoProducto" key={item.id}>
                        <img
                            className="TicketPedidoProductoImg"
                            src={getUploadImageUrl(item.producto_imagen)}
                            alt={item.producto_nombre}
                        />
                    </li>
                ))}
            </ul>
        </div>
    )
}
