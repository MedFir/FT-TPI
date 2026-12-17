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

    for (
        let pagina = Math.max(2, paginaActual - 1);
        pagina <= Math.min(totalPaginas - 1, paginaActual + 1);
        pagina += 1
    ) {
        paginas.push(pagina)
    }

    if (paginaActual < totalPaginas - 2) {
        paginas.push('...')
    }

    paginas.push(totalPaginas)
    return paginas
}

export default function ListadoUsuarios({
    usuarios = [],
    cargando = false,
    offset = 0,
    pasarPagina,
    seleccionarUsuario,
    rolId,
    totalPaginas = 1,
    totalRegistros = 0
}) {
    const [busqueda, setBusqueda] = useState('')
    const [pagina, setPagina] = useState(1)
    const [orden, setOrden] = useState('ASC')
    const [columnaOrdenada, setColumnaOrdenada] = useState('nombre')
    const [ordenarPor, setOrdenarPor] = useState('nombre')
    const [fechaRegistro, setFechaRegistro] = useState('todas')
    const [estado, setEstado] = useState('todos')
    const rolSingular = rolId === 2 ? 'Vendedor' : rolId === 3 ? 'Empleado' : 'Cliente'
    const rolPlural = rolId === 2 ? 'vendedores' : rolId === 3 ? 'empleados' : 'clientes'

    function buscar(event) {
        event.preventDefault()
        setPagina(1)
        pasarPagina(1, 10, busqueda, orden, ordenarPor, fechaRegistro, estado, rolId)
    }

    function cambiarPagina(nuevaPagina) {
        setPagina(nuevaPagina)
        pasarPagina(nuevaPagina, 10, busqueda, orden, ordenarPor, fechaRegistro, estado, rolId)
    }

    function alternarOrden(columna, ordenarPorColumna) {
        const nuevoOrden = columnaOrdenada === columna && orden === 'ASC' ? 'DESC' : 'ASC'
        setOrden(nuevoOrden)
        setColumnaOrdenada(columna)
        setOrdenarPor(ordenarPorColumna)
        setPagina(1)
        pasarPagina(1, 10, busqueda, nuevoOrden, ordenarPorColumna, fechaRegistro, estado, rolId)
    }

    function cambiarFechaRegistro(valor) {
        setFechaRegistro(valor)
        setPagina(1)
        pasarPagina(1, 10, busqueda, orden, ordenarPor, valor, estado, rolId)
    }

    function cambiarEstado(valor) {
        setEstado(valor)
        setPagina(1)
        pasarPagina(1, 10, busqueda, orden, ordenarPor, fechaRegistro, valor, rolId)
    }

    const paginas = obtenerPaginas(totalPaginas, pagina)

    return (
        <div className="listado-vendedores">
            <div className="listado-vendedores__herramientas">
                <form className="listado-vendedores__busqueda" onSubmit={buscar}>
                    <input
                        onChange={(event) => setBusqueda(event.target.value)}
                        placeholder="Buscar por nombre, DNI o correo"
                        type="search"
                        value={busqueda}
                    />
                </form>

                <div className="listado-vendedores__filtros">
                    <select
                        className="listado-vendedores__filtro listado-vendedores__filtro--fecha"
                        onChange={(event) => cambiarFechaRegistro(event.target.value)}
                        value={fechaRegistro}
                    >
                        <option value="todas">Fecha de registro: Todas</option>
                        <option value="hoy">Fecha de registro: Hoy</option>
                        <option value="7dias">Fecha de registro: Últimos 7 días</option>
                        <option value="30dias">Fecha de registro: Últimos 30 días</option>
                        <option value="mes">Fecha de registro: Este mes</option>
                    </select>
                    <select
                        className="listado-vendedores__filtro listado-vendedores__filtro--estado"
                        onChange={(event) => cambiarEstado(event.target.value)}
                        value={estado}
                    >
                        <option value="todos">Estado: Todos</option>
                        <option value="0">Estado: Activo</option>
                        <option value="1">Estado: Inactivo</option>
                    </select>
                </div>

                <p className="listado-vendedores__total">{totalRegistros} {rolPlural}</p>
            </div>

            <div className="listado-vendedores__tabla-contenedor">
                <table className="listado-vendedores__tabla">
                    <thead>
                        <tr>
                            <th className="listado-vendedores__columna--nombre">
                                <button
                                    className="listado-vendedores__orden"
                                    onClick={() => alternarOrden('nombre', 'nombre')}
                                    type="button"
                                >
                                    {rolSingular}
                                    <img
                                        alt=""
                                        className={`listado-vendedores__orden-icono ${columnaOrdenada === 'nombre'
                                            ? `listado-vendedores__orden-icono--${orden.toLowerCase()}`
                                            : ''}`}
                                        src="/general/ordenar-categoria.png"
                                    />
                                </button>
                            </th>
                            <th className="listado-vendedores__columna--fecha_registro">
                                <button
                                    className="listado-vendedores__orden"
                                    onClick={() => alternarOrden('fecha_registro', 'created_at')}
                                    type="button"
                                >
                                    Se registró el
                                    <img
                                        alt=""
                                        className={`listado-vendedores__orden-icono ${columnaOrdenada === 'fecha_registro'
                                            ? `listado-vendedores__orden-icono--${orden.toLowerCase()}`
                                            : ''}`}
                                        src="/general/ordenar-categoria.png"
                                    />
                                </button>
                            </th>
                            <th className="listado-vendedores__columna--dni">
                                <button
                                    className="listado-vendedores__orden"
                                    onClick={() => alternarOrden('dni', 'dni')}
                                    type="button"
                                >
                                    DNI
                                    <img
                                        alt=""
                                        className={`listado-vendedores__orden-icono ${columnaOrdenada === 'dni'
                                            ? `listado-vendedores__orden-icono--${orden.toLowerCase()}`
                                            : ''}`}
                                        src="/general/ordenar-categoria.png"
                                    />
                                </button>
                            </th>
                            <th className="listado-vendedores__columna--correo">
                                <button
                                    className="listado-vendedores__orden"
                                    onClick={() => alternarOrden('correo', 'email')}
                                    type="button"
                                >
                                    Correo
                                    <img
                                        alt=""
                                        className={`listado-vendedores__orden-icono ${columnaOrdenada === 'correo'
                                            ? `listado-vendedores__orden-icono--${orden.toLowerCase()}`
                                            : ''}`}
                                        src="/general/ordenar-categoria.png"
                                    />
                                </button>
                            </th>
                            <th className="listado-vendedores__columna--estado">
                                <button
                                    className="listado-vendedores__orden"
                                    onClick={() => alternarOrden('estado', 'eliminado')}
                                    type="button"
                                >
                                    Estado
                                    <img
                                        alt=""
                                        className={`listado-vendedores__orden-icono ${columnaOrdenada === 'estado'
                                            ? `listado-vendedores__orden-icono--${orden.toLowerCase()}`
                                            : ''}`}
                                        src="/general/ordenar-categoria.png"
                                    />
                                </button>
                            </th>
                            <th className="listado-vendedores__columna--acciones">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando ? (
                            <tr>
                                <td colSpan="6">Cargando {rolPlural}...</td>
                            </tr>
                        ) : usuarios.length > 0 ? (
                            usuarios.map((usuario) => (
                                <tr key={usuario.id}>
                                    <td className="listado-vendedores__columna--nombre">
                                        {usuario.nombre} {usuario.apellido}
                                    </td>
                                    <td className="listado-vendedores__columna--fecha_registro">
                                        {new Intl.DateTimeFormat('es-AR').format(new Date(usuario.created_at))}
                                    </td>
                                    <td className="listado-vendedores__columna--dni">
                                        {usuario.dni || '—'}
                                    </td>
                                    <td className="listado-vendedores__columna--correo">
                                        {usuario.email}
                                    </td>
                                    <td className="listado-vendedores__columna--estado">
                                        <span className={`listado-vendedores__estado listado-vendedores__estado--${Number(usuario.eliminado) === 1 ? 'inactivo' : 'activo'}`}>
                                            {Number(usuario.eliminado) === 1 ? 'Inactivo' : 'Activo'}
                                        </span>
                                    </td>
                                    <td className="listado-vendedores__acciones">
                                        <button
                                            className="listado-vendedores__ver-cuenta"
                                            onClick={() => seleccionarUsuario(usuario)}
                                            type="button"
                                        >
                                            Ver cuenta
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6">No se encontraron {rolPlural}.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="listado-vendedores__pie">
                <p>
                    Mostrando {usuarios.length === 0 ? 0 : offset + 1}
                    –{offset + usuarios.length} de {totalRegistros} {rolPlural}
                </p>

                <div className="listado-vendedores__paginacion">
                    <button
                        disabled={pagina <= 1}
                        onClick={() => cambiarPagina(Math.max(1, pagina - 1))}
                        type="button"
                    >
                        ‹
                    </button>
                    {paginas.map((paginaVisible, indice) => paginaVisible === '...'
                        ? <span key={`elipsis-${indice}`}>...</span>
                        : (
                            <button
                                className={paginaVisible === pagina ? 'listado-vendedores__pagina--actual' : ''}
                                key={paginaVisible}
                                onClick={() => cambiarPagina(paginaVisible)}
                                type="button"
                            >
                                {paginaVisible}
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
