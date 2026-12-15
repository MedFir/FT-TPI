import { useState } from 'react'
import './listadoCategorias.css'

function obtenerPaginas(totalPaginas, pagina) {
    if (totalPaginas <= 5) {
        return Array.from({ length: totalPaginas }, (_, indice) => indice + 1)
    }

    const paginas = [1]
    if (pagina > 3) paginas.push('...')

    for (let numero = Math.max(2, pagina - 1); numero <= Math.min(totalPaginas - 1, pagina + 1); numero += 1) {
        paginas.push(numero)
    }

    if (pagina < totalPaginas - 2) paginas.push('...')
    paginas.push(totalPaginas)
    return paginas
}

export default function ListadoCategorias({
    categorias = [],
    cargando = false,
    totalPaginas = 1,
    totalRegistros = 0,
    offset = 0,
    onBorrar,
    onEditar,
    pasarPagina
}) {
    const [busqueda, setBusqueda] = useState('')
    const [pagina, setPagina] = useState(1)
    const [orden, setOrden] = useState('ASC')

    function buscar(event) {
        event.preventDefault()
        setPagina(1)
        pasarPagina(1, 10, busqueda, orden)
    }

    function cambiarPagina(nuevaPagina) {
        setPagina(nuevaPagina)
        pasarPagina(nuevaPagina, 10, busqueda, orden)
    }

    function alternarOrden() {
        const nuevoOrden = orden === 'ASC' ? 'DESC' : 'ASC'
        setOrden(nuevoOrden)
        setPagina(1)
        pasarPagina(1, 10, busqueda, nuevoOrden)
    }

    const paginas = obtenerPaginas(totalPaginas, pagina)

    return (
        <div className="listado-categorias">
            <div className="listado-categorias__herramientas">
                <form className="listado-categorias__busqueda" onSubmit={buscar}>
                    <input
                        onChange={(event) => setBusqueda(event.target.value)}
                        placeholder="Buscar categoría"
                        type="search"
                        value={busqueda}
                    />
                </form>

                <p className="listado-categorias__total">{totalRegistros} categorías</p>
            </div>

            <div className="listado-categorias__tabla-contenedor">
                <table className="listado-categorias__tabla">
                    <thead>
                        <tr>
                            <th>
                                <button
                                    className="listado-categorias__orden"
                                    onClick={alternarOrden}
                                    type="button"
                                >
                                    Categoría
                                    <img
                                        alt=""
                                        className={`listado-categorias__orden-icono listado-categorias__orden-icono--${orden.toLowerCase()}`}
                                        src="/general/ordenar-categoria.png"
                                    />
                                </button>
                            </th>
                            <th className="listado-categorias__acciones-titulo">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando ? (
                            <tr>
                                <td colSpan="2">Cargando categorías...</td>
                            </tr>
                        ) : categorias.length ? (
                            categorias.map((categoria) => (
                                <tr key={categoria.id}>
                                    <td>{categoria.nombre_cat}</td>
                                    <td className="listado-categorias__acciones">
                                        <button
                                            className="listado-categorias__accion listado-categorias__accion--editar"
                                            onClick={() => onEditar(categoria)}
                                            type="button"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            className="listado-categorias__accion"
                                            onClick={() => onBorrar(categoria)}
                                            type="button"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="2">No hay categorías registradas.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="listado-categorias__pie">
                <p>
                    Mostrando {categorias.length ? offset + 1 : 0}
                    –{offset + categorias.length} de {totalRegistros} categorías
                </p>
                <div className="listado-categorias__paginacion">
                    <button
                        disabled={pagina <= 1}
                        onClick={() => cambiarPagina(Math.max(1, pagina - 1))}
                        type="button"
                    >
                        ‹
                    </button>
                    {paginas.map((numero, indice) => numero === '...'
                        ? <span key={`elipsis-${indice}`}>...</span>
                        : (
                            <button
                                className={numero === pagina ? 'listado-categorias__pagina--actual' : ''}
                                key={numero}
                                onClick={() => cambiarPagina(numero)}
                                type="button"
                            >
                                {numero}
                            </button>
                        ))}
                    <button
                        disabled={totalPaginas === 0 || pagina >= totalPaginas}
                        onClick={() => cambiarPagina(Math.min(totalPaginas, pagina + 1))}
                        type="button"
                    >
                        ›
                    </button>
                </div>
            </div>
        </div>
    )
}
