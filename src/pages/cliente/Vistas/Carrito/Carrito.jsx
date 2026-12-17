import './Carrito.css'
import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { getUploadImageUrl } from '../../../../services/api.js'
import { getNegocioById, negocioEstaAbierto } from '../../../../services/negociosService.js'
import { getProductoById } from '../../../../services/productosService.js'
import {
cambiarCantidadProducto,
eliminarProductoDelCarrito,
obtenerCarritos,
obtenerSubtotal,
suscribirCarritos,
} from '../../../../services/carritoService.js'

export default function Carrito() {
const [carritos, setCarritos] = useState(() => obtenerCarritos())
// Estado para almacenar la información de los negocios (nombre y estado de apertura)
const [negociosInfo, setNegociosInfo] = useState({})
// Estado para almacenar la disponibilidad de los productos (true = disponible, false = no disponible)
const [productosEstado, setProductosEstado] = useState({})
const [, setLocation] = useLocation()

// Suscribirse a los cambios en los carritos para actualizar el estado local cuando se modifiquen
useEffect(() => suscribirCarritos(() => setCarritos(obtenerCarritos())), [])

// Efecto para obtener la información de los negocios asociados a los carritos para mostrar su nombre y estado de apertura
useEffect(() => {
    carritos.forEach((carrito) => {
        if (!carrito.negocioId || negociosInfo[carrito.negocioId]) return
        getNegocioById(carrito.negocioId)
            .then((neg) => neg && setNegociosInfo((prev) => ({
                ...prev,
                [carrito.negocioId]: { nombre: neg.nombre, abierto: negocioEstaAbierto(neg) },
            })))
            .catch(() => {})
    })
}, [carritos, negociosInfo])

// Efecto para obtener la disponibilidad de los productos en los carritos para mostrar si están disponibles o no
useEffect(() => {
    carritos.forEach((carrito) => {
        carrito.productos.forEach((producto) => {
            if (!producto.id || productosEstado[producto.id] !== undefined) return
            getProductoById(producto.id)
                .then((prod) => setProductosEstado((prev) => ({ ...prev, [producto.id]: Boolean(prod?.esta_disponible) })))
                .catch(() => setProductosEstado((prev) => ({ ...prev, [producto.id]: false })))
        })
    })
}, [carritos, productosEstado])

    return (
        <div className="carrito-pagina">
            <div className="lista-carritos">
                <h1>Carritos de compras</h1>
                {carritos.length === 0
                    ? <p className="lista-carritos-vacia">Todavía no tienes carritos.</p>
                    : (
                        <div className="lista-carritos-elementos">
                            {/* Renderiza cada carrito con su información, productos y acciones disponibles */}
                            {carritos.map((carrito, index) => {
                                const enEnvio = carrito.estado === 'enviado'
                                const subtotal = obtenerSubtotal(carrito)
                                const hayNoDisponible = carrito.productos.some(
                                    (p) => productosEstado[String(p.id)] === false
                                )
                                const negocioCerrado = negociosInfo[carrito.negocioId]?.abierto === false

                                return (
                                    <div className="lista-carrito-item" key={carrito.id}>
                                        <div className="lista-carrito-cabecera">
                                            <div>
                                                <span className="lista-carrito-numero">Carrito {index + 1}</span>
                                                <h2>{negociosInfo[carrito.negocioId]?.nombre || carrito.negocio}</h2>
                                            </div>
                                            <span className={`lista-carrito-estado ${enEnvio ? 'lista-carrito-estado-envio' : ''}`}>
                                                {enEnvio ? 'En proceso' : 'Pendiente de pago'}
                                            </span>
                                        </div>

                                        <div className="lista-carrito-productos">
                                            {carrito.productos.map((producto) => (
                                                <div className="lista-carrito-producto" key={producto.id}>
                                                    <img src={getUploadImageUrl(producto.imagen)} alt="" />
                                                    <div className="lista-carrito-producto-info">
                                                        <p>{producto.nombre}</p>
                                                        {!enEnvio && productosEstado[String(producto.id)] !== undefined && (
                                                            <small
                                                                style={{
                                                                    color: productosEstado[String(producto.id)]
                                                                        ? '#28a745'
                                                                        : '#dc3545',
                                                                    fontWeight: 600,
                                                                    display: 'block',
                                                                    marginBottom: '2px',
                                                                }}
                                                            >
                                                                ● {productosEstado[String(producto.id)] ? 'Disponible' : 'No disponible'}
                                                            </small>
                                                        )}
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
                                                disabled={!enEnvio && (negocioCerrado || hayNoDisponible)}
                                                onClick={() => setLocation(`/carrito/${carrito.id}/${enEnvio ? 'envio' : 'pago'}`)}
                                            >
                                                {enEnvio
                                                    ? 'Ver proceso de envío'
                                                    : negocioCerrado
                                                    ? 'Cerrado'
                                                    : hayNoDisponible
                                                    ? 'Producto no disponible'
                                                    : 'Continuar al pago'}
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
