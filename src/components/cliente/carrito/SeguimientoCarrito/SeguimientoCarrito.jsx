import '../../../../pages/cliente/Vistas/Carrito/Carrito.css'
import './SeguimientoCarrito.css'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import { avanzarEstadoEnvio, eliminarCarrito, ESTADOS_ENVIO, obtenerCarrito } from '../../../../services/carritoService.js'

const ETAPAS = [
    { estado: 'confirmado', etiqueta: 'Pedido Confirmado' },
    { estado: 'en_camino', etiqueta: 'En camino' },
    { estado: 'entregado', etiqueta: 'Entregado' },
]

export default function SeguimientoCarrito() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [carrito, setCarrito] = useState(() => obtenerCarrito(id))
    const entregaCompletadaRef = useRef(null)
    const entregado = carrito?.estadoEnvio === 'entregado'

    useEffect(() => {
        const pedido = obtenerCarrito(id)
        if (!pedido || pedido.estado !== 'enviado' || pedido.estadoEnvio === 'entregado') return undefined

        const temporizador = window.setInterval(() => {
            const pedidoActualizado = avanzarEstadoEnvio(id)
            setCarrito(pedidoActualizado)
            if (pedidoActualizado.estadoEnvio === 'entregado') window.clearInterval(temporizador)
        }, 1000)

        return () => window.clearInterval(temporizador)
    }, [id])

    useEffect(() => {
        if (!entregado) return undefined

        const token = {}
        entregaCompletadaRef.current = token
        return () => {
            window.setTimeout(() => {
                if (entregaCompletadaRef.current !== token) return
                eliminarCarrito(id)
                entregaCompletadaRef.current = null
            }, 0)
        }
    }, [id, entregado])

    if (!carrito || carrito.estado !== 'enviado') {
        return <section className="carrito-pagina"><section className="carrito-detalle"><p className="carrito-vacio">No se encontró un envío para este carrito.</p></section></section>
    }

    const estadoActual = carrito.estadoEnvio ?? ESTADOS_ENVIO[0]
    const indiceEstado = ESTADOS_ENVIO.indexOf(estadoActual)
    if (indiceEstado < 0) {
        return <section className="carrito-pagina"><section className="carrito-detalle"><p className="carrito-vacio">El estado del envío no es válido.</p></section></section>
    }

    const indiceEtapaCompletada = indiceEstado - 1
    const mensajeEstado = {
        esperando_confirmacion: `Estamos esperando que “${carrito.negocio}” confirme tu pedido`,
        confirmado: 'Están preparando tu pedido',
        en_camino: 'Tu pedido está en camino',
    }[estadoActual]
    return (
        <section className="carrito-pagina">
            <section className="carrito-proceso">
                <div className="carrito-titulo">
                    <button className="carrito-volver" type="button" aria-label="Volver a mis carritos" onClick={() => setLocation('/carrito')}>‹</button>
                    <h1>Tu carrito <span>|</span> Proceso de envío</h1>
                </div>
                <h2 className="carrito-negocio">{carrito.negocio}</h2>
                <div className="carrito-seguimiento">
                    <div className={`carrito-seguimiento-linea carrito-seguimiento-linea-primera ${indiceEtapaCompletada >= 0 ? 'carrito-seguimiento-linea-activa' : ''}`} />
                    <div className={`carrito-seguimiento-linea carrito-seguimiento-linea-segunda ${indiceEtapaCompletada >= 1 ? 'carrito-seguimiento-linea-activa' : ''}`} />
                    {ETAPAS.map((etapa, index) => {
                        const completada = indiceEtapaCompletada >= index
                        const enCurso = estadoActual === 'en_camino' && etapa.estado === 'en_camino'
                        return (
                            <div
                                className={`carrito-paso ${completada ? 'carrito-paso-activo' : ''} ${enCurso ? 'carrito-paso-en-curso' : ''}`}
                                key={etapa.estado}
                            >
                                <span className="carrito-paso-circulo">{completada ? '✓' : '···'}</span>
                                <span>{etapa.etiqueta}</span>
                            </div>
                        )
                    })}
                </div>
                {entregado ? (
                    <div className="carrito-entregado">
                        <h2>¡Entregamos tu pedido!</h2>
                        <p>¿Quieres escribir una reseña de un producto?</p>
                        <div className="carrito-productos-entregados">
                            {carrito.productos.slice(0, 4).map((producto) => (
                                <button
                                    className="carrito-producto-entregado"
                                    key={producto.id}
                                    type="button"
                                    onClick={() => setLocation(`/producto/${producto.id}`)}
                                >
                                    <img src={producto.imagen} alt="" />
                                    <span>{producto.nombre}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="carrito-estado-envio">{mensajeEstado}</p>
                )}
            </section>
        </section>
    )
}
