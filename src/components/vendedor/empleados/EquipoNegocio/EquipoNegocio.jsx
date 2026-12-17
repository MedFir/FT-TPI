import { useState } from 'react'
import FilaEmpleado from '../FilaEmpleado/FilaEmpleado'
import './EquipoNegocio.css'

const PALABRA_CONFIRMACION = 'DEJAR A LA FAMILIA DEL EMPLEADO SIN COMIDA'
const LIMITE_POR_PAGINA = 6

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

// Cuadro con el listado de empleados vinculados al negocio seleccionado
// Se pasa todo como props para rerenderizar este componente con cada cambio en el componente padre
export default function EquipoNegocio({
    negocios,
    negocioSeleccionadoId,
    onCambiarNegocio,
    empleados,
    paginaActual,
    totalEmpleados = 0,
    totalPaginas,
    onCambiarPagina,
    cargando,
    error,
    onEliminarEmpleado
}) {
    const [empleadoAEliminar, setEmpleadoAEliminar] = useState(null)
    const [textoConfirmacion, setTextoConfirmacion] = useState('')
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState('')
    const negocioSeleccionado = negocios.find(
        (n) => String(n.id) === String(negocioSeleccionadoId)
    )
    const offset = (paginaActual - 1) * LIMITE_POR_PAGINA
    const paginas = obtenerPaginas(totalPaginas, paginaActual)

    function cambiarPagina(nuevaPagina) {
        if (nuevaPagina < 1 || nuevaPagina > totalPaginas || nuevaPagina === paginaActual) return
        onCambiarPagina(nuevaPagina)
    }

    async function handleConfirmarEliminar() {
        if (!empleadoAEliminar || textoConfirmacion !== PALABRA_CONFIRMACION) return
        try {
            setEliminando(true)
            setErrorEliminar('')
            await onEliminarEmpleado(empleadoAEliminar)
            setEmpleadoAEliminar(null)
            setTextoConfirmacion('')
        } catch (err) {
            setErrorEliminar(
                err.response?.data?.error || 'No se pudo desvincular al empleado.'
            )
        } finally {
            setEliminando(false)
        }
    }

    return (
        <div className="equipo-negocio">
            <div className="equipo-negocio__card">
                {/* Header con el nombre del negocio y selector de negocios */}
                <div className="equipo-negocio__header">
                    <h2 className="equipo-negocio__titulo">
                        Equipo de {negocioSeleccionado?.nombre ?? ''}
                    </h2>

                    <select
                        className="equipo-negocio__select"
                        value={negocioSeleccionadoId}
                        onChange={(e) => onCambiarNegocio(e.target.value)}
                    >
                        {negocios.map((negocio) => (
                            <option key={negocio.id} value={String(negocio.id)}>
                                {negocio.nombre}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="equipo-negocio__subbarra">Empleado</div>

                {cargando && <p className="equipo-negocio__estado">Cargando empleados...</p>}

                {!cargando && error && (
                    <p className="equipo-negocio__estado equipo-negocio__estado--error">{error}</p>
                )}

                {/* Si no hay empleados */}
                {!cargando && !error && empleados.length === 0 && (
                    <p className="equipo-negocio__estado">
                        Este negocio todavía no tiene empleados vinculados.
                    </p>
                )}

                {/* Lista de empleados */}
                {!cargando && !error && empleados.length > 0 && (
                    <div className="equipo-negocio__lista">
                        {empleados.map((empleado) => (
                            <FilaEmpleado
                                key={empleado.id}
                                empleado={empleado}
                                onEliminar={(emp) => {
                                    setEmpleadoAEliminar(emp)
                                    setTextoConfirmacion('')
                                    setErrorEliminar('')
                                }}
                            />
                        ))}
                    </div>
                )}

                {/* Pie de página con paginación */}
                <div className="equipo-negocio__footer">
                    <p className="equipo-negocio__conteo">
                        Mostrando {empleados.length === 0 ? 0 : offset + 1}
                        –{offset + empleados.length} de {totalEmpleados} empleados
                    </p>

                    <div className="equipo-negocio__paginacion">
                        <button
                            type="button"
                            className="equipo-negocio__flecha"
                            onClick={() => cambiarPagina(paginaActual - 1)}
                            disabled={paginaActual <= 1 || cargando}
                        >
                            ‹
                        </button>

                        {paginas.map((item, idx) =>
                            item === '...' ? (
                                <span key={`ellipsis-${idx}`} className="equipo-negocio__puntos">
                                    ...
                                </span>
                            ) : (
                                <button
                                    key={item}
                                    type="button"
                                    className={`equipo-negocio__pagina-btn ${
                                        item === paginaActual
                                            ? 'equipo-negocio__pagina-btn--activa'
                                            : ''
                                    }`}
                                    onClick={() => cambiarPagina(item)}
                                    disabled={cargando}
                                >
                                    {item}
                                </button>
                            )
                        )}

                        <button
                            type="button"
                            className="equipo-negocio__flecha"
                            onClick={() => cambiarPagina(paginaActual + 1)}
                            disabled={totalPaginas === 0 || paginaActual >= totalPaginas || cargando}
                        >
                            ›
                        </button>
                    </div>
                </div>
            </div>



            {/* Modal de confirmación para desvincular empleado */}
            {empleadoAEliminar && (
                <div className="equipo-negocio__modal-fondo">
                    <div className="equipo-negocio__modal">
                        <h3 className="equipo-negocio__modal-titulo">Desvincular empleado</h3>
                        <p className="equipo-negocio__modal-texto">
                            Para confirmar la desvinculación de{' '}
                            <strong>
                                {empleadoAEliminar.nombre} {empleadoAEliminar.apellido}
                            </strong>
                            , escribí <strong>{PALABRA_CONFIRMACION}</strong>.
                        </p>
                        <input
                            type="text"
                            className="equipo-negocio__modal-input"
                            value={textoConfirmacion}
                            onChange={(e) => setTextoConfirmacion(e.target.value)}
                            placeholder={PALABRA_CONFIRMACION}
                        />
                        {errorEliminar && (
                            <p className="equipo-negocio__modal-error">{errorEliminar}</p>
                        )}
                        <div className="equipo-negocio__modal-acciones">
                            <button
                                type="button"
                                className="equipo-negocio__modal-cancelar"
                                onClick={() => setEmpleadoAEliminar(null)}
                                disabled={eliminando}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="equipo-negocio__modal-confirmar"
                                disabled={
                                    eliminando || textoConfirmacion !== PALABRA_CONFIRMACION
                                }
                                onClick={handleConfirmarEliminar}
                            >
                                {eliminando ? 'Eliminando...' : 'Confirmar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}


        </div>
    )
}
