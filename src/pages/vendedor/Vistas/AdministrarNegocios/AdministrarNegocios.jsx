import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { obtenerUsuarioActual } from '../../../../services/authService'
import { obtenerNegocios, obtenerUbicacionesNegocios } from '../../../../services/negociosService'
import NegocioMiembrosComerciales, { formatearDireccionNegocio } from '../../../../components/Negocio/NegocioMiembrosComerciales/NegocioMiembrosComerciales'
import './AdministrarNegocios.css'

export default function AdministrarNegocios() {
    const [, setLocation] = useLocation()
    const [negocios, setNegocios] = useState([])
    const [ubicacionesPorNegocio, setUbicacionesPorNegocio] = useState({})
    const [busqueda, setBusqueda] = useState('')
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarNegociosDelVendedor() {
            try {
                setCargando(true)
                setError('')

                const usuario = obtenerUsuarioActual()
                if (!usuario?.id) {
                    setError('No se encontró una sesión de vendedor activa.')
                    setNegocios([])
                    return
                }

                const [negociosVendedor, ubicaciones] = await Promise.all([
                    obtenerNegocios(null, usuario.id),
                    obtenerUbicacionesNegocios().catch(() => []),
                ])

                const mapaUbicaciones = {}
                for (const ubicacion of ubicaciones ?? []) {
                    if (!mapaUbicaciones[ubicacion.negocio_id]) {
                        mapaUbicaciones[ubicacion.negocio_id] = ubicacion
                    }
                }

                setNegocios(negociosVendedor)
                setUbicacionesPorNegocio(mapaUbicaciones)
            } catch (err) {
                setError('No se pudieron cargar tus negocios.')
            } finally {
                setCargando(false)
            }
        }

        cargarNegociosDelVendedor()
    }, [])

    return (
        <section className="administrar-negocios">
            <div className="administrar-negocios__contenedor">
                <h1 className="administrar-negocios__titulo">¿Que local quieres administrar?</h1>

                <div className="administrar-negocios__barra">
                    <button
                        type="button"
                        className="administrar-negocios__crear-btn"
                        onClick={() => setLocation('/negocios/nuevo')}
                    >
                        Crear negocio
                    </button>
                </div>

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
                        {busqueda.trim()
                            ? 'No se encontraron locales que coincidan con tu búsqueda.'
                            : 'Todavía no tenés locales registrados.'}
                    </p>
                )}

                {!cargando && !error && negocios.length > 0 && (
                    <div className="administrar-negocios__grid">
                        {negocios.map((negocio) => (
                            <NegocioMiembrosComerciales
                                key={negocio.id}
                                negocio={negocio}
                                ubicacion={ubicacionesPorNegocio[negocio.id]}
                                onPersonalizar={(n) => setLocation(`/negocios/${n.id}/editar`)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}
