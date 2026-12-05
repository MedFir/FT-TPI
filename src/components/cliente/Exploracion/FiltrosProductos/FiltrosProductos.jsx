import '../FiltrosCompartidos.css'

export default function FiltrosProductos({ filtros, setFiltros }) {
    return (
        <div className="cliente-panel-filtros" id="cliente-panel-filtros">
            <div className="cliente-filtro-fila">
                <span className="cliente-filtro-label">Ordenar por:</span>
                <select
                    className="cliente-filtro-select"
                    id="cliente-filtro-producto-orden"
                    value={filtros.orden}
                    onChange={(event) =>
                        setFiltros((actuales) => ({ ...actuales, orden: event.target.value }))
                    }
                >
                    <option value="precio-ascendente">Precio: Del mas bajo al mas alto</option>
                    <option value="precio-descendente">Precio: Del mas alto al mas bajo</option>
                    <option value="nombre">Nombre</option>
                </select>
            </div>
            <div className="cliente-filtro-fila">
                <span className="cliente-filtro-label">Filtrar por categoría:</span>
                <select
                    className="cliente-filtro-select"
                    id="cliente-filtro-producto-categoria"
                    value={filtros.categoria}
                    onChange={(event) =>
                        setFiltros((actuales) => ({ ...actuales, categoria: event.target.value }))
                    }
                >
                    <option value="todas">Todas las categorías</option>
                    <option value="1">Helados</option>
                    <option value="2">Hamburguesas</option>
                    <option value="3">Pizzas</option>
                    <option value="4">Empanadas</option>
                </select>
            </div>
            <div className="cliente-filtro-fila cliente-filtro-precio">
                <span className="cliente-filtro-label">Rango de precio:</span>
                <div className="cliente-filtro-rango">
                    <input
                        id="cliente-filtro-producto-precio-minimo"
                        type="number"
                        min="0"
                        placeholder="Mínimo"
                        value={filtros.precioMinimo}
                        onChange={(event) =>
                            setFiltros((actuales) => ({ ...actuales, precioMinimo: event.target.value }))
                        }
                    />
                    <span>-</span>
                    <input
                        id="cliente-filtro-producto-precio-maximo"
                        type="number"
                        min="0"
                        placeholder="Máximo"
                        value={filtros.precioMaximo}
                        onChange={(event) =>
                            setFiltros((actuales) => ({ ...actuales, precioMaximo: event.target.value }))
                        }
                    />
                </div>
            </div>
        </div>
    )
}
