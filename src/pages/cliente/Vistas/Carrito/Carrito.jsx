import './Carrito.css'
import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { getUploadImageUrl } from '../../../../services/api.js'
import {
    cambiarCantidadProducto,
    eliminarProductoDelCarrito,
    obtenerCarritos,
    obtenerSubtotal,
    suscribirCarritos,
} from '../../../../services/carritoService.js'

export default function Carrito() {
    const [carritos, setCarritos] = useState(() => obtenerCarritos())
    const [, setLocation] = useLocation()

    useEffect(() => suscribirCarritos(() => setCarritos(obtenerCarritos())), [])

    return (
        <div className="carrito-pagina">
            <div className="lista-carritos">
                        <h1>Carritos de compras</h1>
                        {carritos.length === 0
                            ? <p className="lista-carritos-vacia">Todavía no tienes carritos.</p>
                            : (
                                <div className="lista-carritos-elementos">
                                    {carritos.map((carrito, index) => {
                                        const enEnvio = carrito.estado === 'enviado'
                                        const subtotal = obtenerSubtotal(carrito)
            
                                        return (
                                            <div className="lista-carrito-item" key={carrito.id}>
                                                <div className="lista-carrito-cabecera">
                                                    <div>
                                                        <span className="lista-carrito-numero">Carrito {index + 1}</span>
                                                        <h2>{carrito.negocio}</h2>
                                                    </div>
                                                    <span className={`lista-carrito-estado ${enEnvio ? 'lista-carrito-estado-envio' : ''}`}>
                                                        {enEnvio ? 'En proceso de envío' : 'Pendiente de pago'}
                                                    </span>
                                                </div>
            
                                                <div className="lista-carrito-productos">
                                                    {carrito.productos.map((producto) => (
                                                        <div className="lista-carrito-producto" key={producto.id}>
                                                            <img src={getUploadImageUrl(producto.imagen)} alt="" />
                                                            <div className="lista-carrito-producto-info">
                                                                <p>{producto.nombre}</p>
                                                                <div className="lista-carrito-producto-acciones">
                                                                    {enEnvio ? (
                                                                        <span>{producto.cantidad} {producto.cantidad === 1 ? 'unidad' : 'unidades'}</span>
                                                                    ) : (
                                                                        <>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => eliminarProductoDelCarrito(carrito.id, producto.id)}
                                                                            >
                                                                                ×
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => cambiarCantidadProducto(carrito.id, producto.id, -1)}
                                                                            >
                                                                                −
                                                                            </button>
                                                                            <span>{producto.cantidad}</span>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => cambiarCantidadProducto(carrito.id, producto.id, 1)}
                                                                            >
                                                                                +
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                    <small>C/U: ${producto.precio}</small>
                                                                </div>
                                                            </div>
                                                            <strong className="lista-carrito-producto-total">
                                                                ${producto.precio * producto.cantidad}
                                                            </strong>
                                                        </div>
                                                    ))}
                                                </div>
            
                                                <div className="lista-carrito-pie">
                                                    <p>
                                                        <span>Subtotal</span>
                                                        <strong>${subtotal}</strong>
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => setLocation(`/carrito/${carrito.id}/${enEnvio ? 'envio' : 'pago'}`)}
                                                    >
                                                        {enEnvio ? 'Ver proceso de envío' : 'Continuar al pago'}
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                    </div>
        </div>
    )
}
