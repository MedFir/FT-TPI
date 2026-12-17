import './DetallePedido.css'
import { getUploadImageUrl } from '../../../../services/api.js'
import ProductoPedidoDetalle from '../ProductoPedidoDetalle/ProductoPedidoDetalle.jsx'

const formatoFecha = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
})

const formatoPrecio = new Intl.NumberFormat('es-AR')

export default function DetallePedido({ pedido, onVolver }) {
    const total = (pedido.detalles || []).reduce(
        (subtotal, item) => subtotal + Number(item.precio_unitario) * Number(item.cantidad),
        0,
    )

    return (
        <div className="DetallePedido">
            <div className="DetallePedidoCabecera">
                <button
                    className="DetallePedidoVolver"
                    type="button"
                    onClick={onVolver}
                >
                    ‹
                </button>
                <h1 className="DetallePedidoTitulo">Detalles de pedido</h1>
            </div>

            <div className="DetallePedidoTarjeta">
                <div className="DetallePedidoNegocio">
                    <span className="DetallePedidoNegocioIcono">
                        <img
                            className="DetallePedidoNegocioImg"
                            src={getUploadImageUrl(pedido.negocio_imagen)}
                            alt={pedido.negocio_nombre}
                        />
                    </span>
                    <span>{pedido.negocio_nombre}</span>
                </div>

                <div className="DetallePedidoDatos">
                    <p>
                        <strong>Fecha:</strong>{' '}
                        {formatoFecha.format(new Date(pedido.created_at)).replace(',', '')}
                    </p>
                    {pedido.estado && (
                        <p>
                            <strong>Estado:</strong> {pedido.estado}
                        </p>
                    )}
                    {pedido.direccion && (
                        <p>
                            <strong>Dirección:</strong>
                            <br />
                            “{pedido.direccion}” - {pedido.direccion_detalle}
                        </p>
                    )}
                    {pedido.ciudad && (
                        <p>
                            <strong>Ciudad:</strong>
                            <br />
                            {pedido.ciudad}
                        </p>
                    )}
                    {pedido.provincia && (
                        <p>
                            <strong>Provincia:</strong>
                            <br />
                            {pedido.provincia}
                        </p>
                    )}
                </div>

                {pedido.metodo_pago_alias && (
                    <div className="DetallePedidoPago">
                        <p>
                            <strong>Método de pago:</strong>
                        </p>
                        <p>
                            “{pedido.metodo_pago_alias}” - {pedido.metodo_pago_resumen} terminada en{' '}
                            {pedido.metodo_pago_digitos}
                        </p>
                    </div>
                )}

                <div className="DetallePedidoProductos">
                    <h2>Productos comprados:</h2>
                    <div className="DetallePedidoListaProductos">
                        {(pedido.detalles || []).map((item) => (
                            <ProductoPedidoDetalle key={item.id} producto={item} />
                        ))}
                    </div>
                </div>

                <div className="DetallePedidoTotales">
                    <p className="DetallePedido-Total">
                        <span>Total:</span>
                        <strong>$ {formatoPrecio.format(total)}</strong>
                    </p>
                </div>
            </div>
        </div>
    )
}
