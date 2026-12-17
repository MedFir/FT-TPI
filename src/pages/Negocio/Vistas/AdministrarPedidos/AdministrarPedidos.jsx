import { useEffect, useState } from 'react'
import {
    obtenerPedidosNegocio,
    actualizarEstadoPedido,
    rechazarPedido,
} from '../../../../services/pedidosService.js'
import PedidoTarjeta from '../../../../components/pedidos/PedidoTarjeta/PedidoTarjeta.jsx'
import './AdministrarPedidos.css'

export default function AdministrarPedidos({ negocioId }) {
    const [pedidos, setPedidos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    // Estado para controlar qué pedido se está procesando actualmente para mostrar un indicador de carga en el botón correspondiente
    const [procesandoId, setProcesandoId] = useState(null)

    // Función para cargar los pedidos del negocio
    async function cargarPedidos() {
        if (!negocioId) {
            setCargando(false)
            return
        }
        try {
            setError('')
            const resp = await obtenerPedidosNegocio(negocioId)
            setPedidos(resp.data || [])
        } catch (err) {
            setError(err.message || 'No se pudieron cargar los pedidos')
        } finally {
            setCargando(false)
        }
    }

    // Cargar los pedidos al montar el componente y cada 5 segundos
    useEffect(() => {
        cargarPedidos()
        const intervalo = setInterval(cargarPedidos, 5000)
        return () => clearInterval(intervalo)
    }, [negocioId])

    // Función para cambiar el estado de un pedido
    async function cambiarEstado(pedidoId, nuevoEstado) {
        try {
            setProcesandoId(pedidoId)
            await actualizarEstadoPedido(pedidoId, nuevoEstado)
            // Actualizar el estado del pedido en la lista local
            setPedidos((prev) =>
                prev.map((p) => (p.id === pedidoId ? { ...p, estado: nuevoEstado } : p))
            )
        } catch (err) {
            setError(err.message || 'No se pudo actualizar el pedido')
        } finally {
            setProcesandoId(null)
        }
    }

    // Función para rechazar un pedido
    async function handleRechazar(pedidoId) {
        try {
            setProcesandoId(pedidoId)
            await rechazarPedido(pedidoId)
            setPedidos((prev) => prev.filter((p) => p.id !== pedidoId))
        } catch (err) {
            setError(err.message || 'No se pudo rechazar el pedido')
        } finally {
            setProcesandoId(null)
        }
    }
    // Filtrar los pedidos por estado para mostrarlos en las columnas correspondientes
    const entrantes = pedidos.filter((p) => p.estado === 'entrante')
    const preparando = pedidos.filter((p) => p.estado === 'preparando')

    return (
        <div className="administrar-pedidos">
            <h1 className="administrar-pedidos__titulo">Pedidos entrantes</h1>

            {error && (
                <div className="administrar-pedidos__estado administrar-pedidos__estado--error">
                    {error}
                </div>
            )}

            {/* Mostrar estado de carga o las columnas de pedidos */}
            {cargando ? (
                <div className="administrar-pedidos__estado">Cargando pedidos...</div>
            ) : (
                <div className="administrar-pedidos__columnas">
                    <div className="columna-pedidos">
                        <h2 className="columna-pedidos__titulo">Pedidos entrantes</h2>
                        {/* Mostrar los pedidos entrantes o un mensaje si no hay ninguno */}
                        {entrantes.length === 0 ? (
                            <p className="columna-pedidos__vacio">No hay pedidos entrantes.</p>
                        ) : (
                            <div className="columna-pedidos__grid">
                                {entrantes.map((pedido) => (
                                    <PedidoTarjeta
                                        key={pedido.id}
                                        pedido={pedido}
                                        textoBoton={
                                            procesandoId === pedido.id
                                                ? 'Aceptando...'
                                                : 'Aceptar'
                                        }
                                        varianteBoton="aceptar"
                                        textoRechazar="Rechazar"
                                        procesando={procesandoId === pedido.id}
                                        onAccion={(id) => cambiarEstado(id, 'preparando')}
                                        onRechazar={handleRechazar}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="administrar-pedidos__divisor" />

                    <div className="columna-pedidos">
                        <h2 className="columna-pedidos__titulo">Pedidos preparandose</h2>
                        {/* Mostrar los pedidos en preparación o un mensaje si no hay ninguno */}
                        {preparando.length === 0 ? (
                            <p className="columna-pedidos__vacio">No hay pedidos en preparación.</p>
                        ) : (
                            <div className="columna-pedidos__grid">
                                {preparando.map((pedido) => (
                                    <PedidoTarjeta
                                        key={pedido.id}
                                        pedido={pedido}
                                        textoBoton={
                                            procesandoId === pedido.id
                                                ? 'Actualizando...'
                                                : 'Marcar como entregado'
                                        }
                                        varianteBoton="entregar"
                                        procesando={procesandoId === pedido.id}
                                        onAccion={(id) => cambiarEstado(id, 'completado')}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
