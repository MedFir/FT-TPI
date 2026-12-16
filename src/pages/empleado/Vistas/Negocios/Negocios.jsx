import { useEffect, useState } from 'react'
import { obtenerUsuarioActual } from '../../../../services/authService'
import { obtenerNegocios, obtenerUbicacionesNegocios } from '../../../../services/negociosService'
import { obtenerSolicitudesEmpleado } from '../../../../services/solicitudesService'
import NegocioMiembrosComerciales from '../../../../components/Negocio/NegocioMiembrosComerciales/NegocioMiembrosComerciales'
import '../../../vendedor/Vistas/AdministrarNegocios/AdministrarNegocios.css'
import './Negocios.css'

export default function Negocios() {
    const [negocios, setNegocios] = useState([])
    const [ubicacionesPorNegocio, setUbicacionesPorNegocio] = useState({})
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarNegociosDelEmpleado() {
            try {
                setCargando(true)
                setError('')

                const usuario = obtenerUsuarioActual()
                if (!usuario?.id) {
                    setError('No se encontró una sesión de empleado activa.')
                    setNegocios([])
                    return
                }

                const solicitudes = await obtenerSolicitudesEmpleado()
                const todosLosNegocios = await obtenerNegocios()
                const ubicaciones = await obtenerUbicacionesNegocios().catch(() => [])

                const idsAceptados = solicitudes
                    .filter((s) => s.estado === 'aceptada')
                    .map((s) => s.id_negocio)

                const negociosAceptados = todosLosNegocios.filter((n) =>
                    idsAceptados.includes(n.id)
                )

                const mapaUbicaciones = {}
                ubicaciones.forEach((ubicacion) => {
                    if (!mapaUbicaciones[ubicacion.negocio_id]) {
                        mapaUbicaciones[ubicacion.negocio_id] = ubicacion
                    }
                })

                setNegocios(negociosAceptados)
                setUbicacionesPorNegocio(mapaUbicaciones)
            } catch (err) {
                setError('No se pudieron cargar tus negocios.')
            } finally {
                setCargando(false)
            }
        }

        cargarNegociosDelEmpleado()
    }, [])

    return (
        <section className="administrar-negocios">
            <div className="administrar-negocios__contenedor">
                <h1 className="administrar-negocios__titulo">Mis negocios</h1>

                {cargando && (
                    <p className="administrar-negocios__estado">Cargando tus locales...</p>
                )}

                {!cargando && error && (
                    <p className="administrar-negocios__estado administrar-negocios__estado--error">
                        {error}
                    </p>
                )}

                {!cargando && !error && negocios.length === 0 && (
                    <p className="administrar-negocios__estado">
                        Todavía no estás aceptado en ningún negocio.
                    </p>
                )}

                {!cargando && !error && negocios.length > 0 && (
                    <div className="administrar-negocios__grid">
                        {negocios.map((negocio) => (
                            <NegocioMiembrosComerciales
                                key={negocio.id}
                                negocio={negocio}
                                ubicacion={ubicacionesPorNegocio[negocio.id]}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}
