import './NegocioMiembrosComerciales.css'

export function formatearDireccionNegocio(ubicacion) {
    if (!ubicacion) {
        return {
            lineaPrincipal: 'Dirección no especificada',
            lineaSecundaria: 'Sin localidad registrada',
        }
    }

    const calleYNumero = [ubicacion.calle, ubicacion.numero].filter(Boolean).join(' ')
    const lineaPrincipal = calleYNumero || ubicacion.direccion || 'Dirección no especificada'
    const lineaSecundaria =
        [ubicacion.ciudad || ubicacion.localidad, ubicacion.provincia]
            .filter(Boolean)
            .join(', ') || 'Sin localidad registrada'

    return { lineaPrincipal, lineaSecundaria }
}

export default function NegocioMiembrosComerciales({ negocio, ubicacion, onPersonalizar }) {
    const { lineaPrincipal, lineaSecundaria } = formatearDireccionNegocio(ubicacion)

    return (
        <article className="negocio-card">
            <div className="negocio-card__icono-caja">
                <img
                    src="/NavbarPanel/locales.png"
                    alt=""
                    className="negocio-card__icono"
                    aria-hidden="true"
                />
            </div>

            <h2 className="negocio-card__nombre">{negocio.nombre}</h2>

            <div className="negocio-card__ubicacion">
                <img
                    src="/iconos/ubicacion.png"
                    alt=""
                    className="negocio-card__pin"
                    aria-hidden="true"
                />
                <div className="negocio-card__direccion">
                    <span className="negocio-card__calle">{lineaPrincipal}</span>
                    <span className="negocio-card__localidad">{lineaSecundaria}</span>
                </div>
            </div>

            <div className="negocio-card__acciones">
                {onPersonalizar && (
                    <button
                        type="button"
                        className="negocio-card__boton negocio-card__boton--personalizar"
                        onClick={() => onPersonalizar(negocio)}
                    >
                        Personalizar local
                    </button>
                )}

                <a
                    href={`/negocio/${negocio.id}`}
                    className="negocio-card__boton negocio-card__boton--ir"
                >
                    <span>Ir a negocio</span>
                    <img
                        src="/iconos/flecha-derecha.png"
                        alt=""
                        className="negocio-card__boton-icono"
                        aria-hidden="true"
                    />
                </a>
            </div>
        </article>
    )
}
