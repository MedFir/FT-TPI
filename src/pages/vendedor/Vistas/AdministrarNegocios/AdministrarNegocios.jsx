import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { obtenerUsuarioActual } from '../../../../services/authService'
import { obtenerNegocios, obtenerUbicacionesNegocios } from '../../../../services/negociosService'
import NegocioVendedor, { formatearDireccionNegocio } from '../../../../components/vendedor/NegocioVendedor/NegocioVendedor'
import './AdministrarNegocios.css'

export default function AdministrarNegocios() {
    const [, setLocation] = useLocation()
    const [negocios, setNegocios] = useState([])
    const [ubicacionesPorNegocio, setUbicacionesPorNegocio] = useState({})
    const [busqueda, setBusqueda] = useState('')
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let activo = true

        async function cargarNegociosDelVendedor() {
            try {
                setCargando(true)
                setError('')

                const usuario = obtenerUsuarioActual()
                if (!usuario?.id) {
                    if (activo) {
                        setError('No se encontró una sesión de vendedor activa.')
                        setNegocios([])
                    }
                    return
                }

                const [todosLosNegocios, ubicaciones] = await Promise.all([
                    obtenerNegocios(),
                    obtenerUbicacionesNegocios().catch(() => []),
                ])

                if (!activo) return

                const negociosVendedor = todosLosNegocios.filter(
                    (negocio) => Number(negocio.user_vendedor) === Number(usuario.id)
                )

                const mapaUbicaciones = {}
                for (const ubicacion of ubicaciones ?? []) {
                    if (!mapaUbicaciones[ubicacion.negocio_id]) {
                        mapaUbicaciones[ubicacion.negocio_id] = ubicacion
                    }
                }

                setNegocios(negociosVendedor)
                setUbicacionesPorNegocio(mapaUbicaciones)
            } catch (err) {
                if (activo) {
                    setError('No se pudieron cargar tus negocios.')
                }
            } finally {
                if (activo) {
                    setCargando(false)
                }
            }
        }

        cargarNegociosDelVendedor()
        return () => {
            activo = false
        }
    }, [])

    const termino = busqueda.trim().toLowerCase()


    //CORREJIR ESTO FILTRA LOS NEGOCIOS
    const negociosFiltrados = !termino
        ? negocios
        : negocios.filter((negocio) => {
              const ubicacion = ubicacionesPorNegocio[negocio.id]
              const { lineaPrincipal, lineaSecundaria } = formatearDireccionNegocio(ubicacion)
              const textoBuscable = [
                  negocio.nombre,
                  negocio.sucursal,
                  lineaPrincipal,
                  lineaSecundaria,
              ]
                  .filter(Boolean)
                  .join(' ')
                  .toLowerCase()

              return textoBuscable.includes(termino)
          })

    return (
        <section className="administrar-negocios">
            <div className="administrar-negocios__contenedor">
                <h1 className="administrar-negocios__titulo">¿Que local quieres administrar?</h1>

                <div className="administrar-negocios__barra">
                    <div className="administrar-negocios__buscador">
                        <img
                            src="/SearchCliente/explorar.png"
                            alt=""
                            className="administrar-negocios__buscador-icono"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            className="administrar-negocios__buscador-input"
                            placeholder="Buscar por nombre, sucursal o direccion"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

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

                {!cargando && !error && negociosFiltrados.length === 0 && (
                    <p className="administrar-negocios__estado">
                        {busqueda.trim()
                            ? 'No se encontraron locales que coincidan con tu búsqueda.'
                            : 'Todavía no tenés locales registrados.'}
                    </p>
                )}

                {!cargando && !error && negociosFiltrados.length > 0 && (
                    <div className="administrar-negocios__grid">
                        {negociosFiltrados.map((negocio) => (
                            <NegocioVendedor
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
