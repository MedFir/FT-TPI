import './ProductoTarjeta.css'

export default function ProductoTarjeta({
    producto,
    nombreCategoria,
    seleccionado = false,
    onEditar,
    onEliminar,
}) {
    const disponible = Boolean(producto.esta_disponible)
    const precioFormateado = `$${Number(producto.precio || 0).toLocaleString('es-AR')}`
    const puntuacion = Number(producto.puntuacion_media || 0).toFixed(1)

    return (
        <div className={`negocio-producto-card ${seleccionado ? 'negocio-producto-card--seleccionado' : ''}`}>
            <div className="negocio-producto-card__img-wrap">
                {producto.imagen_url ? (
                    <img
                        src={producto.imagen_url}
                        alt={producto.nombre}
                        className="negocio-producto-card__img"
                    />
                ) : (
                    <div className="negocio-producto-card__placeholder">🍽️</div>
                )}
            </div>

            <div className="negocio-producto-card__info">
                <h3 className="negocio-producto-card__nombre">{producto.nombre}</h3>
                <span className="negocio-producto-card__categoria">
                    {nombreCategoria || 'Sin categoría'}
                </span>
                <div className="negocio-producto-card__rating">
                    <span>★ {puntuacion}</span>
                </div>
                <div
                    className={`negocio-producto-card__estado ${
                        disponible
                            ? 'negocio-producto-card__estado--ok'
                            : 'negocio-producto-card__estado--no'
                    }`}
                >
                    <span className="negocio-producto-card__punto">●</span>
                    <span>{disponible ? 'Disponible' : 'No disponible'}</span>
                </div>
                <div className="negocio-producto-card__precio">{precioFormateado}</div>
            </div>

            <div className="negocio-producto-card__acciones">
                <button
                    type="button"
                    className="negocio-producto-card__icon-btn negocio-producto-card__icon-btn--editar"
                    title="Editar producto"
                    onClick={() => onEditar(producto)}
                >
                    <img src="/iconos/editar.png" alt="Editar" />
                </button>
                <button
                    type="button"
                    className="negocio-producto-card__icon-btn negocio-producto-card__icon-btn--delete"
                    title="Eliminar producto"
                    onClick={() => onEliminar(producto)}
                >
                    <img src="/perfil/trash.png" alt="Eliminar" />
                </button>
            </div>
        </div>
    )
}
