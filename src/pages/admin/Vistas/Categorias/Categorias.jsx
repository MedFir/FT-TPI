import { useEffect, useState } from 'react'
import './Categorias.css'
import Listado from '../../../Listado/Listado.jsx'
import ModalCategoria from '../../../ModalCategoria/ModalCategoria.jsx'
import { actualizarCategoria, crearCategoria, eliminarCategoria, obtenerCategorias } from '../../../../services/categoriasService.js'

function nombreCategoria(categoria) {
    return categoria.nombre_cat
}

function mensajeDeError(error, mensajePredeterminado) {
    const mensajeApi = error?.response?.data?.message ?? error?.response?.data?.error
    return typeof mensajeApi === 'string' && mensajeApi.trim()
        ? mensajeApi
        : mensajePredeterminado
}

export default function Categorias() {
    const [categorias, setCategorias] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [modoModal, setModoModal] = useState('editar')
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null)

    const [totalPaginas, setTotalPaginas] = useState(1)
    const [totalRegistros, setTotalRegistros] = useState(0)
    const [offset, setOffset] = useState(0)

    async function solicitarCategorias(pagina = 1, limit = 10, busqueda = "", orden) {
        const paginaObtenida = await obtenerCategorias(pagina, limit, busqueda, orden)

        if (
            !paginaObtenida
            || !Array.isArray(paginaObtenida.data)
            || !Number.isInteger(Number(paginaObtenida.cantidadRegistros))
            || Number(paginaObtenida.cantidadRegistros) < 0
        ) {
            throw new Error('La respuesta del servicio de categorías no tiene un formato válido.')
        }

        return paginaObtenida
    }

    useEffect(() => {
        let vigente = true

        solicitarCategorias()
            .then((resultado) => {
                if (vigente) {
                    setCategorias(resultado.data)
                    setTotalPaginas(resultado.totalPaginas)
                    setTotalRegistros(resultado.cantidadRegistros)
                    setOffset(resultado.offset)
                }
            })
            .catch((errorCarga) => {
                console.error('Error al cargar categorías para administración:', errorCarga)
                if (vigente) {
                    setError(mensajeDeError(errorCarga, 'No se pudieron cargar las categorías.'))
                }
            })
            .finally(() => {
                if (vigente) {
                    setCargando(false)
                }
            })

        return () => {
            vigente = false
        }
    }, [])

    async function actualizarListado(pagina = 1, limit = 10, busqueda = "", orden = "") {
        const resultado = await solicitarCategorias(pagina, limit, busqueda, orden)
        setCategorias(resultado.data)
        setTotalPaginas(resultado.totalPaginas)
        setTotalRegistros(resultado.cantidadRegistros)
        setOffset(resultado.offset)
    }

    async function guardarCategoria(nombre_cat) {
        setError('')

        if (modoModal === 'editar' && categoriaSeleccionada) {
            await actualizarCategoria(categoriaSeleccionada.id, nombre_cat)
            setCategorias((actuales) => actuales.map((categoria) => (
                categoria.id === categoriaSeleccionada.id
                    ? { ...categoria, nombre_cat }
                    : categoria
            )))
        } else {
            await crearCategoria(nombre_cat)
        }

        try {
            await actualizarListado()
        } catch (errorCarga) {
            setError(mensajeDeError(
                errorCarga,
                'El cambio se guardó, pero no se pudo actualizar el listado.'
            ))
        }
    }

    const editar = (categoria) => {
        setCategoriaSeleccionada(categoria)
        setModoModal('editar')
    }

    async function borrarCategoria(categoria) {
        const confirmar = window.confirm(`¿Eliminar la categoría "${categoria.nombre_cat}"?`)
        if (!confirmar) {
            return
        }

        setError('')

        try {
            await eliminarCategoria(categoria.id)
        } catch (errorEliminacion) {
            setError(mensajeDeError(errorEliminacion, 'No se pudo eliminar la categoría.'))
            return
        }

        setCategorias((actuales) => actuales.filter((elemento) => elemento.id !== categoria.id))

        try {
            await actualizarListado()
        } catch (errorCarga) {
            setError(mensajeDeError(
                errorCarga,
                'La categoría se eliminó, pero no se pudo actualizar el listado.'
            ))
        }
    }

    const columnas = [
        {
            key: 'nombre_cat',
            titulo: 'Categoría',
            renderizar: nombreCategoria
        }
    ]

    return (
        <div className="categorias-page">
            <header className="categorias-page__barra">
                <nav className="categorias-page__migas">
                    <span>Administración</span>
                    <span>/</span>
                    <span>Categorías</span>
                </nav>
                <div className="categorias-page__cuenta">
                    <strong>Superadmin</strong>
                    <span>Cuenta principal</span>
                </div>
            </header>

            <section className="categorias-page__contenido">
                <div className="categorias-page__titulo">
                    <h1>Categorías de productos</h1>
                    <p>Define y organiza las categorías disponibles para todos los negocios.</p>
                </div>

                {error && <p className="categorias-page__error">{error}</p>}

                <div className="categorias-page__cuerpo">
                    <Listado
                        columnas={columnas}
                        etiquetaRegistros="categorías"
                        estaCargando={cargando}
                        onBorrar={borrarCategoria}
                        onEditar={editar}
                        placeholderBusqueda="Buscar categoría"
                        registros={categorias}
                        totalPaginas={totalPaginas}
                        totalRegistros={totalRegistros}
                        offset={offset}
                        pasarPagina={actualizarListado}
                    />

                    <ModalCategoria
                        categoria={categoriaSeleccionada}
                        key={categoriaSeleccionada ? `editar-${categoriaSeleccionada.id}` : 'crear'}
                        modo={modoModal}
                        onCambiarModo={setModoModal}
                        onGuardar={guardarCategoria}
                    />
                </div>
            </section>
        </div>
    )
}
