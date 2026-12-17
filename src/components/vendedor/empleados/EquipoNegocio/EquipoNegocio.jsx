import { useState } from 'react'
import FilaEmpleado from '../FilaEmpleado/FilaEmpleado'
import './EquipoNegocio.css'

const PALABRA_CONFIRMACION = 'DEJAR A LA FAMILIA DEL EMPLEADO SIN COMIDA'

// Cuadro con el listado de empleados vinculados al negocio seleccionado
// Se pasa todo como props para rerenderizar este componente con cada cambio en el componente padre
export default function EquipoNegocio({negocios, negocioSeleccionadoId, onCambiarNegocio, empleados, paginaActual, totalPaginas, onCambiarPagina, cargando, error, onEliminarEmpleado }) {
    const [empleadoAEliminar, setEmpleadoAEliminar] = useState(null)
    const [textoConfirmacion, setTextoConfirmacion] = useState('')
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState('')
    const negocioSeleccionado = negocios.find(
        (n) => String(n.id) === String(negocioSeleccionadoId)
    )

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
                    <div className="equipo-negocio__paginacion">
                        {Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((numero) => (
                            <button
                                key={numero}
                                type="button"
                                className={`equipo-negocio__pagina-btn ${
                                    numero === paginaActual
                                        ? 'equipo-negocio__pagina-btn--activa'
                                        : ''
                                }`}
                                onClick={() => onCambiarPagina(numero)}
                            >
                                {numero}
                            </button>
                        ))}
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
