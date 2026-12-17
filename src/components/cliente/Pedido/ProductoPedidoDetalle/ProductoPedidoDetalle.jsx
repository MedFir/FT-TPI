import './ProductoPedidoDetalle.css'
import { getUploadImageUrl } from '../../../../services/api.js'

export default function ProductoPedidoDetalle({ producto }) {
    const precio = Number(producto.precio_unitario || 0)
    const subtotal = precio * Number(producto.cantidad || 1)
    const unidad = producto.cantidad === 1 ? 'unidad' : 'unidades'

    return (
        <div className="ProductoPedidoDetalle">
            <span className="ProductoPedidoDetalleIcono">
                <img
                    className="ProductoPedidoDetalleImg"
                    src={getUploadImageUrl(producto.producto_imagen)}
                    alt={producto.producto_nombre}
                />
            </span>
            <div className="ProductoPedidoDetalleDatos">
                <p className="ProductoPedidoDetalleNombre">{producto.producto_nombre}</p>
                <p>{producto.cantidad} {unidad}</p>
            </div>
            <div className="ProductoPedidoDetallePrecios">
                <p>
                    <span>Precio unitario:</span>
                    <strong>$ {precio.toLocaleString('es-AR')}</strong>
                </p>
                <p>
                    <span>Subtotal:</span>
                    <strong>$ {subtotal.toLocaleString('es-AR')}</strong>
                </p>
            </div>
        </div>
    )
}
