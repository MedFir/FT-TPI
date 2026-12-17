import { useEffect, useState } from 'react'
import { obtenerUsuarioActual } from '../../../../services/authService'
import { obtenerNegocios } from '../../../../services/negociosService'
import { desvincularEmpleado, obtenerEmpleadosPorNegocio } from '../../../../services/usuariosService'
import { obtenerSolicitudesPorNegocio } from '../../../../services/solicitudesService'
import AgregarEmpleadoModal from '../../../../components/vendedor/empleados/AgregarEmpleadoModal/AgregarEmpleadoModal'
import EquipoNegocio from '../../../../components/vendedor/empleados/EquipoNegocio/EquipoNegocio'
import SolicitudesEnviadas from '../../../../components/vendedor/empleados/SolicitudesEnviadas/SolicitudesEnviadas'
import './AdministrarEmpleados.css'

export default function AdministrarEmpleados() {
    const [negocios, setNegocios] = useState([])
    const [negocioSeleccionadoId, setNegocioSeleccionadoId] = useState('')
    const [empleados, setEmpleados] = useState([])
    const [paginaEmpleados, setPaginaEmpleados] = useState(1)
    const [totalEmpleados, setTotalEmpleados] = useState(0)
    const [totalPaginasEmpleados, setTotalPaginasEmpleados] = useState(1)
    const [solicitudesEnviadas, setSolicitudesEnviadas] = useState([])

    const [cargandoNegocios, setCargandoNegocios] = useState(true)
    const [cargandoDatos, setCargandoDatos] = useState(false)
    const [error, setError] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')

    useEffect(() => {
        async function cargarNegocios() {
            try {
                setCargandoNegocios(true)
                const usuario = obtenerUsuarioActual()
                const negociosVendedor = await obtenerNegocios(null, usuario.id)
                setNegocios(negociosVendedor)
                if (negociosVendedor.length > 0) {
                    setNegocioSeleccionadoId(String(negociosVendedor[0].id))
                }
            } catch {
                setError('No se pudieron cargar tus negocios.')
            } finally {
                setCargandoNegocios(false)
            }
        }

        cargarNegocios()
    }, [])

    useEffect(() => {
        if (!negocioSeleccionadoId) return

        async function cargarDatosNegocio() {
            try {
                setCargandoDatos(true)
                setError('')
                const [resEmpleados, listaSolicitudes] = await Promise.all([
                    obtenerEmpleadosPorNegocio(negocioSeleccionadoId, paginaEmpleados, 6),
                    obtenerSolicitudesPorNegocio(negocioSeleccionadoId)
                ])
                setEmpleados(resEmpleados.empleados ?? [])
                setTotalEmpleados(resEmpleados.total ?? 0)
                setTotalPaginasEmpleados(resEmpleados.totalPaginas ?? 1)
                setSolicitudesEnviadas(listaSolicitudes)
            } catch {
                setError('No se pudieron cargar los empleados de este negocio.')
                setEmpleados([])
                setTotalEmpleados(0)
                setTotalPaginasEmpleados(1)
                setSolicitudesEnviadas([])
            } finally {
                setCargandoDatos(false)
            }
        }

        cargarDatosNegocio()
    }, [negocioSeleccionadoId, paginaEmpleados])

    async function handleSolicitudEnviada(negocioDestinoId, mensaje) {
        setMensajeExito(mensaje)
        if (String(negocioDestinoId) === String(negocioSeleccionadoId)) {
            const listaSolicitudes = await obtenerSolicitudesPorNegocio(negocioSeleccionadoId)
            setSolicitudesEnviadas(listaSolicitudes)
        }
    }

    async function handleEliminarEmpleado(empleado) {
        await desvincularEmpleado(empleado.email, Number(negocioSeleccionadoId))
        setEmpleados((prev) => prev.filter((emp) => emp.id !== empleado.id))
        const nuevoTotal = Math.max(0, totalEmpleados - 1)
        setTotalEmpleados(nuevoTotal)
        setTotalPaginasEmpleados(Math.max(1, Math.ceil(nuevoTotal / 6)))
        if (empleados.length === 1 && paginaEmpleados > 1) {
            setPaginaEmpleados((prev) => prev - 1)
        }
        setMensajeExito(
            `Se desvinculó a ${empleado.nombre ?? ''} ${empleado.apellido ?? ''} del negocio.`
        )
    }

    return (
        <div className="administrar-empleados">
            <div className="administrar-empleados__contenedor">
                <h1 className="administrar-empleados__titulo">Administrar empleados</h1>

                <AgregarEmpleadoModal
                    negocios={negocios}
                    negocioSeleccionadoId={negocioSeleccionadoId}
                    onSolicitudEnviada={handleSolicitudEnviada}
                />

                {mensajeExito && (
                    <div className="administrar-empleados__alerta">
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

                {!cargandoNegocios && negocios.length === 0 && (
                    <p className="administrar-empleados__estado">
                        Todavía no tenés negocios registrados para administrar empleados.
                    </p>
                )}

                {!cargandoNegocios && negocios.length > 0 && (
                    <div className="administrar-empleados__bloques">
                        <EquipoNegocio
                            negocios={negocios}
                            negocioSeleccionadoId={negocioSeleccionadoId}
                            onCambiarNegocio={(nuevoId) => {
                                setNegocioSeleccionadoId(nuevoId)
                                setPaginaEmpleados(1)
                            }}
                            empleados={empleados}
                            paginaActual={paginaEmpleados}
                            totalEmpleados={totalEmpleados}
                            totalPaginas={totalPaginasEmpleados}
                            onCambiarPagina={setPaginaEmpleados}
                            cargando={cargandoDatos}
                            error={error}
                            onEliminarEmpleado={handleEliminarEmpleado}
                        />

                        <SolicitudesEnviadas
                            solicitudes={solicitudesEnviadas}
                            cargando={cargandoDatos}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
