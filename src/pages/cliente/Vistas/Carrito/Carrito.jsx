import './Carrito.css'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import ListaCarritos from '../../../../components/cliente/carrito/ListaCarritos/ListaCarritos.jsx'
import { getUploadImageUrl } from '../../../../services/api.js'
import {
    cambiarCantidadProducto,
    eliminarProductoDelCarrito,
    obtenerCarrito,
    obtenerSubtotal,
    suscribirCarritos,
} from '../../../../services/carritoService.js'

function moneda(valor) {
    return Number(valor).toLocaleString('es-AR')
}

export default function Carrito() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [carrito, setCarrito] = useState(() => id ? obtenerCarrito(id) : null)

    useEffect(() => {
        return suscribirCarritos(() => setCarrito(id ? obtenerCarrito(id) : null))
    }, [id])

    if (!id) {
        return <section className="carrito-pagina"><ListaCarritos /></section>
    }

    if (!carrito || carrito.estado !== 'local') {
        return (
            <section className="carrito-pagina">
                <section className="carrito-detalle">
                    <p className="carrito-vacio">Este carrito ya no está disponible.</p>
                    <button className="carrito-boton-principal" type="button" onClick={() => setLocation('/carrito')}>
                        Volver a mis carritos
                    </button>
                </section>
            </section>
        )
    }

    const subtotal = obtenerSubtotal(carrito)
    return (
        <section className="carrito-pagina">
            <section className="carrito-detalle">
                <div className="carrito-titulo">
                    <button className="carrito-volver" type="button" aria-label="Volver a mis carritos" onClick={() => setLocation('/carrito')}>‹</button>
                    <h1>Tu carrito <span>|</span> {carrito.negocio}</h1>
                </div>
                <h2 className="carrito-negocio">{carrito.negocio}</h2>
                {carrito.productos.length === 0 ? (
                    <p className="carrito-vacio">No quedan productos en este carrito.</p>
                ) : carrito.productos.map((producto) => (
                    <article className="carrito-producto" key={producto.id}>
                        <img className="carrito-producto-imagen" src={getUploadImageUrl(producto.imagen)} alt="" />
                        <div className="carrito-producto-info">
                            <p>{producto.nombre}</p>
                            <div className="carrito-producto-acciones">
                                <button
                                    className="carrito-eliminar"
                                    type="button"
                                    aria-label={`Eliminar ${producto.nombre}`}
                                    onClick={() => eliminarProductoDelCarrito(carrito.id, producto.id)}
                                >
                                    <img src="/perfil/trash.png" alt="" />
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Quitar una unidad de ${producto.nombre}`}
                                    onClick={() => cambiarCantidadProducto(carrito.id, producto.id, -1)}
                                >
                                    −
                                </button>
                                <span>{producto.cantidad}</span>
                                <button
                                    type="button"
                                    aria-label={`Agregar una unidad de ${producto.nombre}`}
                                    onClick={() => cambiarCantidadProducto(carrito.id, producto.id, 1)}
                                >
                                    +
                                </button>
                                <small>C/U: <strong>${moneda(producto.precio)}</strong></small>
                            </div>
                        </div>
                        <div className="carrito-producto-total">
                            <span>Total:</span>
                            <strong>${moneda(producto.precio * producto.cantidad)}</strong>
                        </div>
                    </article>
                ))}
                {carrito.productos.length > 0 && (
                    <div className="carrito-resumen">
                        <p className="carrito-subtotal">
                            <span>Subtotal:</span>
                            <strong>${moneda(subtotal)}</strong>
                        </p>
                        <button className="carrito-boton-principal" type="button" onClick={() => setLocation(`/carrito/${carrito.id}/pago`)}>
                            Ir a pagar
                        </button>
                    </div>
                )}
            </section>
        </section>
    )
}
