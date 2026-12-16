import { useEffect, useState } from 'react'
import { obtenerUsuarioActual } from '../../../../services/authService'
import { obtenerNegocios } from '../../../../services/negociosService'
import { getUploadImageUrl } from '../../../../services/api'
import {
    desvincularEmpleado,
    enviarSolicitudEmpleado,
    obtenerEmpleadosPorNegocio,
} from '../../../../services/usuariosService'
import './AdministrarEmpleados.css'

const PALABRA_CONFIRMACION = 'ELIMINAR'
const EMPLEADOS_POR_PAGINA = 6

function obtenerIniciales(nombre, apellido) {
    const primera = nombre?.trim()?.[0] ?? ''
    const segunda = apellido?.trim()?.[0] ?? ''
    return `${primera}${segunda}`.toUpperCase() || '?'
}

function obtenerNombreCompleto(empleado) {
    return `${empleado.nombre ?? ''} ${empleado.apellido ?? ''}`.trim()
}

export default function AdministrarEmpleados() {
    const [negocios, setNegocios] = useState([])
    const [negocioSeleccionadoId, setNegocioSeleccionadoId] = useState('')
    const [empleados, setEmpleados] = useState([])
    const [busqueda, setBusqueda] = useState('')
    const [paginaActual, setPaginaActual] = useState(1)

    const [cargandoNegocios, setCargandoNegocios] = useState(true)
    const [cargandoEmpleados, setCargandoEmpleados] = useState(false)
    const [error, setError] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')

    // Modal agregar empleado
    const [mostrarModalAgregar, setMostrarModalAgregar] = useState(false)
    const [emailNuevoEmpleado, setEmailNuevoEmpleado] = useState('')
    const [negocioSolicitudId, setNegocioSolicitudId] = useState('')
    const [enviandoSolicitud, setEnviandoSolicitud] = useState(false)
    const [errorSolicitud, setErrorSolicitud] = useState('')

    // Modal confirmar eliminacion
    const [empleadoAEliminar, setEmpleadoAEliminar] = useState(null)
    const [textoConfirmacion, setTextoConfirmacion] = useState('')
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState('')

    useEffect(() => {
        let activo = true

        async function cargarNegocios() {
            try {
                setCargandoNegocios(true)
                setError('')

                const usuario = obtenerUsuarioActual()
                if (!usuario?.id) {
                    if (activo) {
                        setError('No se encontró una sesión de vendedor activa.')
                        setNegocios([])
                    }
                    return
                }

                const negociosVendedor = await obtenerNegocios(null, usuario.id)
                if (!activo) return

                setNegocios(negociosVendedor)
                if (negociosVendedor.length > 0) {
                    setNegocioSeleccionadoId(String(negociosVendedor[0].id))
                }
            } catch {
                if (activo) {
                    setError('No se pudieron cargar tus negocios.')
                }
            } finally {
                if (activo) {
                    setCargandoNegocios(false)
                }
            }
        }

        cargarNegocios()
        return () => {
            activo = false
        }
    }, [])

    useEffect(() => {
        if (!negocioSeleccionadoId) {
            setEmpleados([])
            return
        }

        let activo = true

        async function cargarEmpleados() {
            try {
                setCargandoEmpleados(true)
                setError('')
                const lista = await obtenerEmpleadosPorNegocio(negocioSeleccionadoId)
                if (!activo) return
                setEmpleados(lista)
                setPaginaActual(1)
            } catch {
                if (activo) {
                    setError('No se pudieron cargar los empleados de este negocio.')
                    setEmpleados([])
                }
            } finally {
                if (activo) {
                    setCargandoEmpleados(false)
                }
            }
        }

        cargarEmpleados()
        return () => {
            activo = false
        }
    }, [negocioSeleccionadoId])

    const negocioSeleccionado = negocios.find(
        (n) => String(n.id) === String(negocioSeleccionadoId)
    )

    const termino = busqueda.trim().toLowerCase()
    const empleadosFiltrados = !termino
        ? empleados
        : empleados.filter((emp) => {
              const nombreCompleto = obtenerNombreCompleto(emp).toLowerCase()
              const correo = (emp.email ?? '').toLowerCase()
              return nombreCompleto.includes(termino) || correo.includes(termino)
          })

    const totalPaginas = Math.max(1, Math.ceil(empleadosFiltrados.length / EMPLEADOS_POR_PAGINA))
    const paginaSegura = Math.min(paginaActual, totalPaginas)
    const inicio = (paginaSegura - 1) * EMPLEADOS_POR_PAGINA
    const empleadosPaginados = empleadosFiltrados.slice(inicio, inicio + EMPLEADOS_POR_PAGINA)

    const abrirModalAgregar = () => {
        setEmailNuevoEmpleado('')
        setNegocioSolicitudId(negocioSeleccionadoId || (negocios[0] ? String(negocios[0].id) : ''))
        setErrorSolicitud('')
        setMostrarModalAgregar(true)
    }

    const handleEnviarSolicitud = async (e) => {
        e.preventDefault()
        const emailLimpio = emailNuevoEmpleado.trim()

        if (!emailLimpio || !negocioSolicitudId) {
            setErrorSolicitud('Ingresá un correo y seleccioná un negocio.')
            return
        }

        try {
            setEnviandoSolicitud(true)
            setErrorSolicitud('')
            await enviarSolicitudEmpleado(emailLimpio, Number(negocioSolicitudId))
            const negocioDestino = negocios.find(
                (n) => String(n.id) === String(negocioSolicitudId)
            )
            setMostrarModalAgregar(false)
            setMensajeExito(
                `Solicitud enviada a ${emailLimpio}${negocioDestino ? ` para ${negocioDestino.nombre}` : ''}.`
            )
        } catch (err) {
            setErrorSolicitud(
                err.response?.data?.error || 'No se pudo enviar la solicitud al empleado.'
            )
        } finally {
            setEnviandoSolicitud(false)
        }
    }

    const abrirModalEliminar = (empleado) => {
        setEmpleadoAEliminar(empleado)
        setTextoConfirmacion('')
        setErrorEliminar('')
    }

    const handleConfirmarEliminar = async () => {
        if (!empleadoAEliminar || !negocioSeleccionadoId) return
        if (textoConfirmacion !== PALABRA_CONFIRMACION) return

        try {
            setEliminando(true)
            setErrorEliminar('')
            await desvincularEmpleado(empleadoAEliminar.email, Number(negocioSeleccionadoId))
            setEmpleados((prev) => prev.filter((emp) => emp.id !== empleadoAEliminar.id))
            setMensajeExito(
                `Se desvinculó a ${obtenerNombreCompleto(empleadoAEliminar)} del negocio.`
            )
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

    const textoConteo = (() => {
        const total = empleadosFiltrados.length
        if (total === 0) return 'Sin empleados para mostrar'
        if (total === 1) return 'Mostrando 1 empleado'
        if (totalPaginas === 1) return `Mostrando los ${total} empleados`
        const fin = Math.min(inicio + EMPLEADOS_POR_PAGINA, total)
        return `Mostrando ${inicio + 1}-${fin} de ${total} empleados`
    })()

    return (
        <div className="administrar-empleados">
            <div className="administrar-empleados__contenedor">
                <h1 className="administrar-empleados__titulo">Administrar empleados</h1>

                <div className="administrar-empleados__acciones-superiores">
                    <button
                        type="button"
                        className="administrar-empleados__agregar-btn"
                        onClick={abrirModalAgregar}
                        disabled={cargandoNegocios || negocios.length === 0}
                    >
                        <span>+</span>
                        <span>Agregar empleado</span>
                    </button>
                </div>

                {mensajeExito && (
                    <div className="administrar-empleados__alerta-exito">
                        <span>{mensajeExito}</span>
                        <button
                            type="button"
                            className="administrar-empleados__alerta-cerrar"
                            onClick={() => setMensajeExito('')}
                        >
                            ×
                        </button>
                    </div>
                )}

                {cargandoNegocios && (
                    <p className="administrar-empleados__estado">Cargando tus negocios...</p>
                )}

                {!cargandoNegocios && error && negocios.length === 0 && (
                    <p className="administrar-empleados__estado administrar-empleados__estado--error">
                        {error}
                    </p>
                )}

                {!cargandoNegocios && !error && negocios.length === 0 && (
                    <p className="administrar-empleados__estado">
                        Todavía no tenés negocios registrados para administrar empleados.
                    </p>
                )}

                {!cargandoNegocios && negocios.length > 0 && (
                    <div className="administrar-empleados__card">
                        <div className="administrar-empleados__card-header">
                            <h2 className="administrar-empleados__subtitulo">
                                Equipo de {negocioSeleccionado?.nombre ?? ''}
                            </h2>

                            <div className="administrar-empleados__controles">
                                <div className="administrar-empleados__buscador">
                                    <img
                                        src="/SearchCliente/explorar.png"
                                        alt=""
                                        className="administrar-empleados__buscador-icono"
                                    />
                                    <input
                                        type="text"
                                        className="administrar-empleados__buscador-input"
                                        placeholder="Buscar por nombre o correo"
                                        value={busqueda}
                                        onChange={(e) => {
                                            setBusqueda(e.target.value)
                                            setPaginaActual(1)
                                        }}
                                    />
                                </div>

                                <select
                                    className="administrar-empleados__select-negocio"
                                    value={negocioSeleccionadoId}
                                    onChange={(e) => {
                                        setNegocioSeleccionadoId(e.target.value)
                                        setBusqueda('')
                                    }}
                                >
                                    {negocios.map((negocio) => (
                                        <option key={negocio.id} value={negocio.id}>
                                            {negocio.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="administrar-empleados__tabla-header">
                            <span>Empleado</span>
                        </div>

                        {cargandoEmpleados && (
                            <p className="administrar-empleados__estado-lista">
                                Cargando empleados...
                            </p>
                        )}

                        {!cargandoEmpleados && error && (
                            <p className="administrar-empleados__estado-lista administrar-empleados__estado--error">
                                {error}
                            </p>
                        )}

                        {!cargandoEmpleados && !error && empleadosFiltrados.length === 0 && (
                            <p className="administrar-empleados__estado-lista">
                                {termino
                                    ? 'No se encontraron empleados que coincidan con tu búsqueda.'
                                    : 'Este negocio todavía no tiene empleados vinculados.'}
                            </p>
                        )}

                        {!cargandoEmpleados && !error && empleadosPaginados.length > 0 && (
                            <ul className="administrar-empleados__lista">
                                {empleadosPaginados.map((empleado) => {
                                    const nombreCompleto = obtenerNombreCompleto(empleado)
                                    const avatarUrl = empleado.imagen_url
                                        ? getUploadImageUrl(empleado.imagen_url)
                                        : ''

                                    return (
                                        <li key={empleado.id} className="administrar-empleados__fila">
                                            <div className="administrar-empleados__info">
                                                <div className="administrar-empleados__avatar">
                                                    {avatarUrl ? (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={nombreCompleto}
                                                            className="administrar-empleados__avatar-img"
                                                        />
                                                    ) : (
                                                        <span>
                                                            {obtenerIniciales(
                                                                empleado.nombre,
                                                                empleado.apellido
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="administrar-empleados__datos">
                                                    <span className="administrar-empleados__nombre">
                                                        {nombreCompleto}
                                                    </span>
                                                    <span className="administrar-empleados__email">
                                                        {empleado.email}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                className="administrar-empleados__eliminar-btn"
                                                onClick={() => abrirModalEliminar(empleado)}
                                            >
                                                Eliminar
                                            </button>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}

                        <div className="administrar-empleados__card-footer">
                            <span className="administrar-empleados__conteo">{textoConteo}</span>

                            <div className="administrar-empleados__paginacion">
                                {Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map(
                                    (numero) => (
                                        <button
                                            key={numero}
                                            type="button"
                                            className={`administrar-empleados__pagina-btn ${
                                                numero === paginaSegura
                                                    ? 'administrar-empleados__pagina-btn--activa'
                                                    : ''
                                            }`}
                                            onClick={() => setPaginaActual(numero)}
                                        >
                                            {numero}
                                        </button>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {mostrarModalAgregar && (
                <div className="administrar-empleados__modal-fondo">
                    <form className="administrar-empleados__modal" onSubmit={handleEnviarSolicitud}>
                        <h3 className="administrar-empleados__modal-titulo">Agregar empleado</h3>
                        <p className="administrar-empleados__modal-texto">
                            Ingresá el correo del empleado y elegí el negocio que administrará para
                            enviarle una solicitud de vinculación.
                        </p>

                        <div className="administrar-empleados__modal-campo">
                            <span className="administrar-empleados__modal-label">
                                Correo electrónico
                            </span>
                            <input
                                type="email"
                                className="administrar-empleados__modal-input"
                                placeholder="empleado@correo.com"
                                value={emailNuevoEmpleado}
                                onChange={(e) => setEmailNuevoEmpleado(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="administrar-empleados__modal-campo">
                            <span className="administrar-empleados__modal-label">
                                Negocio a administrar
                            </span>
                            <select
                                className="administrar-empleados__modal-input"
                                value={negocioSolicitudId}
                                onChange={(e) => setNegocioSolicitudId(e.target.value)}
                                required
                            >
                                {negocios.map((negocio) => (
                                    <option key={negocio.id} value={negocio.id}>
                                        {negocio.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {errorSolicitud && (
                            <p className="administrar-empleados__modal-error">{errorSolicitud}</p>
                        )}

                        <div className="administrar-empleados__modal-acciones">
                            <button
                                type="button"
                                className="administrar-empleados__modal-cancelar"
                                onClick={() => setMostrarModalAgregar(false)}
                                disabled={enviandoSolicitud}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="administrar-empleados__modal-confirmar"
                                disabled={enviandoSolicitud}
                            >
                                {enviandoSolicitud ? 'Enviando...' : 'Enviar solicitud'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {empleadoAEliminar && (
                <div className="administrar-empleados__modal-fondo">
                    <div className="administrar-empleados__modal">
                        <h3 className="administrar-empleados__modal-titulo">¿Eliminar empleado?</h3>
                        <p className="administrar-empleados__modal-texto">
                            Esta acción desvinculará a{' '}
                            <strong>{obtenerNombreCompleto(empleadoAEliminar)}</strong> (
                            {empleadoAEliminar.email}) de{' '}
                            <strong>{negocioSeleccionado?.nombre}</strong>. Para confirmar, escribí la
                            palabra <strong>{PALABRA_CONFIRMACION}</strong>:
                        </p>
                        <input
                            type="text"
                            className="administrar-empleados__modal-input"
                            placeholder={PALABRA_CONFIRMACION}
                            value={textoConfirmacion}
                            onChange={(e) => setTextoConfirmacion(e.target.value)}
                            autoFocus
                        />
                        {errorEliminar && (
                            <p className="administrar-empleados__modal-error">{errorEliminar}</p>
                        )}
                        <div className="administrar-empleados__modal-acciones">
                            <button
                                type="button"
                                className="administrar-empleados__modal-cancelar"
                                onClick={() => setEmpleadoAEliminar(null)}
                                disabled={eliminando}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="administrar-empleados__modal-confirmar"
                                onClick={handleConfirmarEliminar}
                                disabled={eliminando || textoConfirmacion !== PALABRA_CONFIRMACION}
                            >
                                {eliminando ? 'Eliminando...' : 'Eliminar definitivamente'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
