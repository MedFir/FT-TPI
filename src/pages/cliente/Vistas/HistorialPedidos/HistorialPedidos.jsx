import './HistorialPedidos.css'
import { useEffect, useState } from 'react'
import { obtenerMisPedidos } from '../../../../services/pedidosService.js'
import TicketPedido from '../../../../components/cliente/Pedido/TicketPedido/TicketPedido.jsx'
import DetallePedido from '../../../../components/cliente/Pedido/DetallePedido/DetallePedido.jsx'

export default function HistorialPedidos() {
    const [pedidos, setPedidos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null)

    useEffect(() => {
        obtenerMisPedidos()
            .then((data) => setPedidos(data || []))
            .catch((err) => setError(err.message || 'No se pudieron cargar tus pedidos'))
            .finally(() => setCargando(false))
    }, [])

    return (
        <div className="HistorialPedidos">
            {pedidoSeleccionado ? (
                <DetallePedido
                    pedido={pedidoSeleccionado}
                    onVolver={() => setPedidoSeleccionado(null)}
                />
            ) : (
                <div className="HistorialPedidosContenido">
                    <h1 id="HistorialPedidosTitulo">Historial de pedidos</h1>
                    {cargando && <p>Cargando pedidos...</p>}
                    {error && <p style={{ color: '#c81e1e' }}>{error}</p>}
                    {!cargando && !error && pedidos.length === 0 && (
                        <p>Todavía no realizaste ningún pedido.</p>
                    )}
                    <div className="ListaPedidos">
                        {pedidos.map((pedido) => (
                            <TicketPedido
                                key={pedido.id}
                                pedido={pedido}
                                onSelect={() => setPedidoSeleccionado(pedido)}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
