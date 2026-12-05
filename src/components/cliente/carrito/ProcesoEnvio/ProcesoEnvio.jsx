import './ProcesoEnvio.css'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import { avanzarEstadoEnvio, eliminarCarrito, ESTADOS_ENVIO, obtenerCarrito } from '../../../../services/carritoService.js'


//Etapas del ENVIO una vez pagado y confirmado por el local y su texto correspondiente
const ETAPAS = [
    { estado: 'confirmado', etiqueta: 'Pedido Confirmado' },
    { estado: 'en_camino', etiqueta: 'En camino' },
    { estado: 'entregado', etiqueta: 'Entregado' },
]

export default function ProcesoEnvio() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [carrito, setCarrito] = useState(() => obtenerCarrito(id))
    const entregado = carrito?.estadoEnvio === 'entregado'

    //Envio simulado
    useEffect(() => {
        const pedido = obtenerCarrito(id)
        if (!pedido || pedido.estado !== 'enviado' || pedido.estadoEnvio === 'entregado') return undefined

        const temporizador = window.setInterval(() => {
            const pedidoActualizado = avanzarEstadoEnvio(id)
            setCarrito(pedidoActualizado)
            if (pedidoActualizado.estadoEnvio === 'entregado') window.clearInterval(temporizador)
        }, 1500)

        return () => window.clearInterval(temporizador)
    }, [id])

    function salirDeEnvio(rutaDestino) {
        if (entregado) {
            eliminarCarrito(id)
        }
        setLocation(rutaDestino)
    }

   


    const estadoActual = carrito.estadoEnvio ?? ESTADOS_ENVIO[0]
    const indiceEstado = ESTADOS_ENVIO.indexOf(estadoActual)

    //Si el estado del envio no es valido
    if (indiceEstado < 0) {
        return (
            <div className="carrito-pagina">
                <div className="carrito-detalle">
                    <p className="carrito-vacio">El estado del envío no es válido.</p>
                </div>
            </div>
        )
    }
    //Si no se encontro el carrito o no esta en estado de envio
    if (!carrito || carrito.estado !== 'enviado') {
        return (
            <div className="carrito-pagina">
                <div className="carrito-detalle">
                    <p className="carrito-vacio">No se encontró un envío para este carrito.</p>
                </div>
            </div>
        )
    }

    //Textos y estados de la barra de seguimiento
    const indiceEtapaCompletada = indiceEstado - 1
    const mensajeEstado = {
        esperando_confirmacion: `Estamos esperando que “${carrito.negocio}” confirme tu pedido`,
        confirmado: 'Están preparando tu pedido',
        en_camino: 'Tu pedido está en camino',
    }[estadoActual]


    return (
        <div className="carrito-pagina">
            <div className="carrito-proceso">
                <div className="carrito-titulo">
                    <button className="carrito-volver" type="button" onClick={() => salirDeEnvio('/carrito')}>‹</button>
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

                {
                //Si ya se entregó el pedido, se muestra la opcion de escribir reseña de productos (primeros 4)
                entregado ? (
                    <div className="carrito-entregado">
                        <h2>¡Entregamos tu pedido!</h2>
                        <p>¿Quieres escribir una reseña de un producto?</p>
                        <div className="carrito-productos-entregados">
                            {carrito.productos.slice(0, 4).map((producto) => (
                                <button
                                    className="carrito-producto-entregado"
                                    key={producto.id}
                                    type="button"
                                    onClick={() => salirDeEnvio(`/producto/${producto.id}`)}
                                >
                                    <img src={producto.imagen}/>
                                    <span>{producto.nombre}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="carrito-estado-envio">{mensajeEstado}</p>
                )}

            </div>
        </div>
    )
}