import { useState } from 'react'
import './Listado.css'

function obtenerPaginas(totalPaginas, paginaActual) {

    if (totalPaginas <= 5) {
        return Array.from({ length: totalPaginas }, (_, indice) => indice + 1)
    }

    const paginas = [1]

    if (paginaActual > 3) {
        paginas.push('...')
    }

    const inicio = Math.max(2, paginaActual - 1)
    const fin = Math.min(totalPaginas - 1, paginaActual + 1)

    for (let pagina = inicio; pagina <= fin; pagina += 1) {
        paginas.push(pagina)
    }

    if (paginaActual < totalPaginas - 2) {
        paginas.push('...')
    }

    paginas.push(totalPaginas)
    return paginas
}

export default function Listado({
    columnas = [],
    etiquetaRegistros = 'registros',
    estaCargando = false,
    onBorrar,
    onEditar,
    placeholderBusqueda = 'Buscar',
    registros = [],
    totalPaginas, 
    totalRegistros,
    offset,
    pasarPagina
}) {
    const [busqueda, setBusqueda] = useState('')
    const [pagina, setPagina] = useState(1)
    const [orden, setOrden] = useState("ASC")

    const cambiarPagina = (nuevaPagina) => {
        setPagina(nuevaPagina);
        pasarPagina(nuevaPagina, 10);
    }

    const buscarPorNombre = (event) => {
        event.preventDefault();

        setPagina(1);
        pasarPagina(1, 10, busqueda);
    }

    const alternarOrden = ()=> {
        const nuevoOrden = orden === "ASC" ? "DESC" : "ASC"

        setOrden(nuevoOrden)
        setPagina(1)
        pasarPagina(1, 10, busqueda, nuevoOrden)
    }

    const botonesPagina = obtenerPaginas(totalPaginas, pagina)
    const tieneAcciones = Boolean(onEditar || onBorrar)

    return (
        <section className="listado">
            <div className="listado__herramientas">
                <label className="listado__busqueda">
                    <span className="listado__solo-lectores">Buscar</span>
                    <form onSubmit={buscarPorNombre}>
                        <input
                            onChange={(event) => setBusqueda(event.target.value)}
                            placeholder={placeholderBusqueda}
                            type="search"
                            value={busqueda}
                        />
                    </form>
                </label>

                <p className="listado__total">
                    {totalRegistros} {etiquetaRegistros}
                </p>
            </div>

            <div className="listado__tabla-contenedor">
                <table className="listado__tabla">
                    <thead>
                        <tr>
                            {columnas.map((columna) => (
                                <th
                                    key={columna.key}
                                >
                                    <button
                                        className="listado__orden"
                                        onClick={() => alternarOrden(columna)}
                                        type="button"
                                    >
                                        {columna.titulo}
                                        <span>
                                            {orden === "ASC"
                                                ? ' ↑' : ' ↓'
                                            }
                                        </span>

                                    </button>
                                </th>
                            ))}
                            {tieneAcciones && <th className="listado__acciones-titulo">Acciones</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {estaCargando ? (
                            <tr>
                                <td colSpan={columnas.length + Number(tieneAcciones)}>
                                    Cargando categorías...
                                </td>
                            </tr>
                        ) : registros.length > 0 ? (
                            registros.map((registro) => (
                                <tr key={registro.id}>
                                    {columnas.map((columna) => (
                                        <td key={columna.key}>
                                            {columna.renderizar(registro)}
                                        </td>
                                    ))}
                                    {tieneAcciones && (
                                        <td className="listado__acciones">
                                            {onEditar && (
                                                <button
                                                    className="listado__accion listado__accion--editar"
                                                    onClick={() => onEditar(registro)}
                                                    type="button"
                                                >
                                                    Editar
                                                </button>
                                            )}
                                            {onBorrar && (
                                                <button
                                                    className="listado__accion"
                                                    onClick={() => onBorrar(registro)}
                                                    type="button"
                                                >
                                                    Eliminar
                                                </button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columnas.length + Number(tieneAcciones)}>
                                    {registros.length === 0
                                        ? 'No hay categorías registradas.'
                                        : 'No se encontraron categorías.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <footer className="listado__pie">
                <p>
                    Mostrando {registros.length === 0 ? 0 : offset + 1}
                    –{offset + registros.length} de {totalRegistros} {etiquetaRegistros}
                </p>

                <nav className="listado__paginacion">
                    <button
                        disabled={pagina <= 1}
                        onClick={() => cambiarPagina(Math.max(1, pagina - 1))}
                        type="button"
                    >
                        ‹
                    </button>
                    {botonesPagina.map((paginaVisible, indice) => (
                        paginaVisible === '...'
                            ? <span className="listado__elipsis" key={`elipsis-${indice}`}>...</span>
                            : (
                                <button
                                    className={paginaVisible === pagina ? 'listado__pagina--actual' : ''}
                                    key={paginaVisible}
                                    onClick={() => cambiarPagina(paginaVisible)}
                                    type="button"
                                >
                                    {paginaVisible}
                                </button>
                            )
                    ))}
                    <button
                        disabled={totalPaginas === 0 || pagina >= totalPaginas}
                        onClick={() => cambiarPagina(Math.min(totalPaginas, pagina + 1))}
                        type="button"
                    >
                        ›
                    </button>
                </nav>
            </footer>
        </section>
    )
}
