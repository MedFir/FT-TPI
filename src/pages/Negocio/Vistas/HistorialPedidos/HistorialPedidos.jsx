import { useEffect, useState } from 'react'
import { obtenerHistorialPedidosNegocio } from '../../../../services/pedidosService.js'
import './HistorialPedidos.css'

const LIMITE_POR_PAGINA = 10

// Obtiene un array de páginas para la paginación, incluyendo puntos suspensivos si es necesario
function obtenerPaginas(totalPaginas, paginaActual) {
    if (totalPaginas <= 5) {
        return Array.from({ length: totalPaginas }, (_, indice) => indice + 1)
    }

    const paginas = [1]
    if (paginaActual > 3) {
        paginas.push('...')
    }

    for (
        let pagina = Math.max(2, paginaActual - 1);
        pagina <= Math.min(totalPaginas - 1, paginaActual + 1);
        pagina += 1
    ) {
        paginas.push(pagina)
    }

    if (paginaActual < totalPaginas - 2) {
        paginas.push('...')
    }

    paginas.push(totalPaginas)
    return paginas
}

function formatearHora(fechaStr) {
    if (!fechaStr) return ''
    const fecha = new Date(fechaStr)
    if (Number.isNaN(fecha.getTime())) return ''
    return fecha.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    })
}

function formatearTotal(pedido) {
    if (pedido.total_calculado !== undefined && pedido.total_calculado !== null) {
        return `$${Number(pedido.total_calculado).toLocaleString('es-AR')}`
    }
    const detalles = pedido.detalles || []
    const total = detalles.reduce(
        (acc, item) => acc + Number(item.precio_unitario || 0) * Number(item.cantidad || 0),
        0
    )
    return `$${total.toLocaleString('es-AR')}`
}

function formatearProductos(detalles = []) {
    if (!detalles.length) return 'Sin productos'
    return detalles
        .map((d) => `${d.cantidad}x ${d.producto_nombre || 'Producto'}`)
        .join(', ')
}

function obtenerClaseEstado(estado = '') {
    const normalizado = estado.toLowerCase().trim()
    if (normalizado === 'entregado' || normalizado === 'completado') return 'estado-badge--verde'
    if (normalizado === 'en camino' || normalizado === 'preparando') return 'estado-badge--amarillo'
    if (normalizado === 'cancelado' || normalizado === 'rechazado') return 'estado-badge--rojo'
    return 'estado-badge--neutro'
}

export default function HistorialPedidos({ negocioId }) {
    const [pedidos, setPedidos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    const [pagina, setPagina] = useState(1)
    const [totalPaginas, setTotalPaginas] = useState(1)
    const [totalRegistros, setTotalRegistros] = useState(0)

    const [busqueda, setBusqueda] = useState('')
    const [estado, setEstado] = useState('todos')
    const [totalMin, setTotalMin] = useState('')
    const [totalMax, setTotalMax] = useState('')
    const [horaDesde, setHoraDesde] = useState('')
    const [horaHasta, setHoraHasta] = useState('')

    const [ordenarPor, setOrdenarPor] = useState('id')
    const [orden, setOrden] = useState('DESC')

    async function cargarHistorial({
        nuevaPagina = pagina,
        nuevaBusqueda = busqueda,
        nuevoEstado = estado,
        nuevoTotalMin = totalMin,
        nuevoTotalMax = totalMax,
        nuevaHoraDesde = horaDesde,
        nuevaHoraHasta = horaHasta,
        nuevoOrdenarPor = ordenarPor,
        nuevoOrden = orden,
    } = {}) {
        if (!negocioId) {
            setCargando(false)
            return
        }

        setCargando(true)
        setError('')

        try {
            const respuesta = await obtenerHistorialPedidosNegocio({
                negocioId,
                pagina: nuevaPagina,
                limit: LIMITE_POR_PAGINA,
                busqueda: nuevaBusqueda,
                estado: nuevoEstado,
                totalMin: nuevoTotalMin,
                totalMax: nuevoTotalMax,
                horaDesde: nuevaHoraDesde,
                horaHasta: nuevaHoraHasta,
                ordenarPor: nuevoOrdenarPor,
                orden: nuevoOrden,
            })

            setPedidos(respuesta.data || [])
            setTotalPaginas(respuesta.totalPaginas || 1)
            setTotalRegistros(respuesta.cantidadRegistros || 0)
        } catch (err) {
            setError(err.message || 'No se pudo cargar el historial de pedidos.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarHistorial({ nuevaPagina: 1 })
    }, [negocioId])

    function manejarBusqueda(e) {
        e.preventDefault()
        setPagina(1)
        cargarHistorial({ nuevaPagina: 1 })
    }

    function cambiarPagina(nuevaPagina) {
        if (nuevaPagina < 1 || nuevaPagina > totalPaginas || nuevaPagina === pagina) return
        setPagina(nuevaPagina)
        cargarHistorial({ nuevaPagina })
    }

    function alternarOrden(columna) {
        const nuevoOrden = ordenarPor === columna && orden === 'ASC' ? 'DESC' : 'ASC'
        setOrdenarPor(columna)
        setOrden(nuevoOrden)
        setPagina(1)
        cargarHistorial({
            nuevaPagina: 1,
            nuevoOrdenarPor: columna,
            nuevoOrden,
        })
    }

    function cambiarEstado(valor) {
        setEstado(valor)
        setPagina(1)
        cargarHistorial({ nuevaPagina: 1, nuevoEstado: valor })
    }

    function aplicarFiltros() {
        setPagina(1)
        cargarHistorial({ nuevaPagina: 1 })
    }

    const paginas = obtenerPaginas(totalPaginas, pagina)

    return (
        <div className="historial-negocio">
            <div className="historial-negocio__barra-filtros">
                <form className="historial-negocio__buscador" onSubmit={manejarBusqueda}>
                    <img
                        src="/NavbarCliente/explorar.png"
                        alt="Buscar"
                        className="historial-negocio__icono-buscar"
                    />
                    <input
                        type="text"
                        placeholder="Buscar por id, cliente"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </form>

                <div className="historial-negocio__filtro-grupo">
                    <span>Filtrar por estado:</span>
                    <select
                        value={estado}
                        onChange={(e) => cambiarEstado(e.target.value)}
                    >
                        <option value="todos">Todos</option>
                        <option value="entrante">Entrante</option>
                        <option value="preparando">Preparando</option>
                        <option value="completado">Completado</option>
                        <option value="rechazado">Rechazado</option>
                    </select>
                </div>

                <div className="historial-negocio__filtro-grupo">
                    <span>Rango de total:</span>
                    <div className="historial-negocio__rango">
                        <input
                            type="number"
                            placeholder="Mínimo"
                            value={totalMin}
                            onChange={(e) => setTotalMin(e.target.value)}
                            onBlur={aplicarFiltros}
                        />
                        <span>-</span>
                        <input
                            type="number"
                            placeholder="Máximo"
                            value={totalMax}
                            onChange={(e) => setTotalMax(e.target.value)}
                            onBlur={aplicarFiltros}
                        />
                    </div>
                </div>

                <div className="historial-negocio__filtro-grupo">
                    <span>Rango de hora:</span>
                    <div className="historial-negocio__rango">
                        <input
                            type="time"
                            value={horaDesde}
                            onChange={(e) => {
                                setHoraDesde(e.target.value)
                                setPagina(1)
                                cargarHistorial({ nuevaPagina: 1, nuevaHoraDesde: e.target.value })
                            }}
                        />
                        <span>-</span>
                        <input
                            type="time"
                            value={horaHasta}
                            onChange={(e) => {
                                setHoraHasta(e.target.value)
                                setPagina(1)
                                cargarHistorial({ nuevaPagina: 1, nuevaHoraHasta: e.target.value })
                            }}
                        />
                    </div>
                </div>
            </div>

            {error && <p className="historial-negocio__error">{error}</p>}

            <div className="historial-negocio__tabla-contenedor">
                <table className="historial-negocio__tabla">
                    <thead>
                        <tr>
                            <th>
                                <button type="button" onClick={() => alternarOrden('id')}>
                                    ID {ordenarPor === 'id' ? (orden === 'ASC' ? '↑' : '↓') : '+'}
                                </button>
                            </th>
                            <th>
                                <button type="button" onClick={() => alternarOrden('cliente')}>
                                    Cliente {ordenarPor === 'cliente' ? (orden === 'ASC' ? '↑' : '↓') : '+'}
                                </button>
                            </th>
                            <th>Productos</th>
                            <th>
                                <button type="button" onClick={() => alternarOrden('total')}>
                                    Total {ordenarPor === 'total' ? (orden === 'ASC' ? '↑' : '↓') : '+'}
                                </button>
                            </th>
                            <th>
                                <button type="button" onClick={() => alternarOrden('estado')}>
                                    Estado {ordenarPor === 'estado' ? (orden === 'ASC' ? '↑' : '↓') : '+'}
                                </button>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando ? (
                            <tr>
                                <td colSpan="5" className="historial-negocio__vacio">
                                    Cargando historial de pedidos...
                                </td>
                            </tr>
                        ) : pedidos.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="historial-negocio__vacio">
                                    No se encontraron pedidos con los filtros actuales.
                                </td>
                            </tr>
                        ) : (
                            pedidos.map((pedido) => {
                                const nombreCliente = `${pedido.cliente_nombre || ''} ${pedido.cliente_apellido || ''}`.trim() || 'Cliente'
                                const hora = formatearHora(pedido.created_at || pedido.fecha)
                                const estadoVisible = Number(pedido.eliminado) === 1 ? 'rechazado' : pedido.estado

                                return (
                                    <tr key={pedido.id}>
                                        <td className="historial-negocio__id">#{pedido.id}</td>
                                        <td className="historial-negocio__cliente">{nombreCliente}</td>
                                        <td className="historial-negocio__productos">
                                            {formatearProductos(pedido.detalles)}
                                        </td>
                                        <td className="historial-negocio__total">{formatearTotal(pedido)}</td>
                                        <td>
                                            <div className="historial-negocio__estado-celda">
                                                <span className={`estado-badge ${obtenerClaseEstado(estadoVisible)}`}>
                                                    {estadoVisible}
                                                </span>
                                                {hora && <span className="historial-negocio__hora">{hora}</span>}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className="historial-negocio__pie">
                <span className="historial-negocio__resumen">
                    Mostrando {pedidos.length} de {totalRegistros} pedidos
                </span>

                <div className="historial-negocio__paginacion">
                    <button
                        type="button"
                        className="paginacion-flecha"
                        onClick={() => cambiarPagina(pagina - 1)}
                        disabled={pagina <= 1 || cargando}
                    >
                        ‹
                    </button>

                    {paginas.map((item, idx) =>
                        item === '...' ? (
                            <span key={`ellipsis-${idx}`} className="paginacion-puntos">
                                ...
                            </span>
                        ) : (
                            <button
                                key={item}
                                type="button"
                                className={`paginacion-numero ${item === pagina ? 'paginacion-numero--activo' : ''}`}
                                onClick={() => cambiarPagina(item)}
                                disabled={cargando}
                            >
                                {item}
                            </button>
                        )
                    )}

                    <button
                        type="button"
                        className="paginacion-flecha"
                        onClick={() => cambiarPagina(pagina + 1)}
                        disabled={pagina >= totalPaginas || cargando}
                    >
                        ›
                    </button>
                </div>
            </div>
        </div>
    )
}
