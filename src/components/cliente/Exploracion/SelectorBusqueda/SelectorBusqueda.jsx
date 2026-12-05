import './SelectorBusqueda.css'

export default function SelectorBusqueda({ tipoBusqueda, onCambiarTipo }) {
    return (
        <div className="cliente-exploracion-buscar">
            <span>Buscar:</span>
            <div className="cliente-exploracion-opciones">
                <button
                    className={tipoBusqueda === 'productos' ? 'activo' : ''}
                    type="button"
                    onClick={() => onCambiarTipo('productos')}
                >
                    Productos
                </button>
                <button
                    className={tipoBusqueda === 'negocios' ? 'activo' : ''}
                    type="button"
                    onClick={() => onCambiarTipo('negocios')}
                >
                    Negocios
                </button>
            </div>
        </div>
    )
}
