import './ProcesoEnvio.css'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import { eliminarCarrito, obtenerCarrito } from '../../../../services/carritoService.js'
import { obtenerPedidoPorId } from '../../../../services/pedidosService.js'
import { getNegocioById } from '../../../../services/negociosService.js'

const ESTADOS_ENVIO = ['esperando_confirmacion', 'confirmado', 'en_camino', 'entregado', 'rechazado']

function mapearEstadoBackend(estadoBackend, eliminado) {
    if (eliminado === 1 || eliminado === true) {
        return 'rechazado'
    }
    if (estadoBackend === 'completado') {
        return 'en_camino'
    }
    if (estadoBackend === 'preparando') {
        return 'confirmado'
    }
    return 'esperando_confirmacion'
}


//Etapas del ENVIO una vez pagado y confirmado por el local y su texto correspondiente
const ETAPAS = [
    { estado: 'confirmado', etiqueta: 'Pedido Confirmado' },
    { estado: 'en_camino', etiqueta: 'En camino' },
    { estado: 'entregado', etiqueta: 'Entregado' },
]

export default function ProcesoEnvio() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [carrito] = useState(() => obtenerCarrito(id))
    const [nombreNegocio, setNombreNegocio] = useState('Cargando...')
    const [estadoEnvio, setEstadoEnvio] = useState('esperando_confirmacion')
    const [cargandoEstado, setCargandoEstado] = useState(Boolean(carrito?.pedidoId))
    const entregado = estadoEnvio === 'entregado'

    // carga el nombre del negocio para mostrarlo en la pantalla
    useEffect(() => {
        if (!carrito?.negocioId) return
        getNegocioById(carrito.negocioId)
            .then((neg) => {
                setNombreNegocio(neg?.nombre || carrito?.negocio || '')
            })
            .catch(() => {
                setNombreNegocio(carrito?.negocio || '')
            })
    }, [carrito?.negocioId])

    // Consulta periódicamente al backend el estado real del pedido
    useEffect(() => {
        if (!carrito || carrito.estado !== 'enviado' || !carrito.pedidoId) return undefined

        let activo = true
        let timerEntrega = null
        let simulacionIniciada = false

        const consultarEstado = async () => {
            try {
                const pedido = await obtenerPedidoPorId(carrito.pedidoId)
                if (!activo) return
                const nuevoEstado = mapearEstadoBackend(pedido.estado, pedido.eliminado)

                if (nuevoEstado === 'en_camino') {
                    if (!simulacionIniciada) {
                        simulacionIniciada = true
                        setEstadoEnvio('en_camino')
                        timerEntrega = window.setTimeout(() => {
                            if (activo) setEstadoEnvio('entregado')
                        }, 5000)
                    }
                } else {
                    setEstadoEnvio(nuevoEstado)
                }
            } catch {
                // Si falla un intento, se reintenta en el próximo intervalo
            } finally {
                if (activo) setCargandoEstado(false)
            }
        }

        consultarEstado()
        const temporizador = window.setInterval(consultarEstado, 2000)

        return () => {
            activo = false
            window.clearInterval(temporizador)
            if (timerEntrega) window.clearTimeout(timerEntrega)
        }
    }, [carrito])

    // Función para salir de la pantalla de envío y eliminar el carrito si ya fue entregado o rechazado
    function salirDeEnvio(rutaDestino) {
        if (entregado || estadoEnvio === 'rechazado') {
            eliminarCarrito(id)
        }
        setLocation(rutaDestino)
    }

   


    // Si no existe un carrito pendiente de envío muestra el mensaje vacio
    const estadoActual = estadoEnvio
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
    const rechazado = estadoActual === 'rechazado'
    const indiceEtapaCompletada = rechazado ? -1 : indiceEstado - 1
    const mensajeEstado = {
        esperando_confirmacion: `Estamos esperando que “${nombreNegocio}” confirme tu pedido`,
        confirmado: 'Están preparando tu pedido',
        en_camino: 'Tu pedido está en camino',
        rechazado: `‘${nombreNegocio}’ rechazó tu pedido.`,
    }[estadoActual]


    return (
        <div className="carrito-pagina">
            <div className="carrito-proceso">
                <div className="carrito-titulo">
                    <button className="carrito-volver" type="button" onClick={() => salirDeEnvio('/carrito')}>‹</button>
                    <h1>Tu carrito <span>|</span> Proceso de envío</h1>
                </div>
                <h2 className="carrito-negocio">{nombreNegocio}</h2>
                {cargandoEstado ? (
                    <p style={{ textAlign: 'center', color: '#666666', padding: '24px 0' }}>
                        Cargando estado del pedido...
                    </p>
                ) : (
                    <>
                    <div className="carrito-seguimiento">
                    <div className={`carrito-seguimiento-linea carrito-seguimiento-linea-primera ${indiceEtapaCompletada >= 0 ? 'carrito-seguimiento-linea-activa' : ''}`} />
                    <div className={`carrito-seguimiento-linea carrito-seguimiento-linea-segunda ${indiceEtapaCompletada >= 1 ? 'carrito-seguimiento-linea-activa' : ''}`} />
                    {ETAPAS.map((etapa, index) => {
                        const esRechazo = rechazado && index === 0
                        const completada = !rechazado && indiceEtapaCompletada >= index
                        const enCurso = estadoActual === 'en_camino' && etapa.estado === 'en_camino'
                        return (
                            <div
                                className={`carrito-paso ${completada ? 'carrito-paso-activo' : ''} ${enCurso ? 'carrito-paso-en-curso' : ''} ${esRechazo ? 'carrito-paso-rechazado' : ''}`}
                                key={etapa.estado}
                            >
                                <span className="carrito-paso-circulo">
                                    {esRechazo ? '✕' : completada ? '✓' : '···'}
                                </span>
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
                    </>
                )}

            </div>
        </div>
    )
}