import './NegocioVendedor.css'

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

export default function NegocioVendedor({ negocio, ubicacion, onPersonalizar }) {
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

            <button
                type="button"
                className="negocio-card__boton"
                onClick={() => onPersonalizar?.(negocio)}
            >
                Personalizar local
            </button>
        </article>
    )
}
