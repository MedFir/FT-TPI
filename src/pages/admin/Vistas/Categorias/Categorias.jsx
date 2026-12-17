import { useEffect, useState } from 'react'
import './Categorias.css'
import ListadoCategorias from '../../../../components/admin/categorias/listadoCategorias.jsx'
import ModalCategorias from '../../../../components/admin/categorias/modalCategorias.jsx'
import ModalConfirmacion from '../../../../components/admin/ModalConfirmacion/ModalConfirmacion.jsx'
import { actualizarCategoria, crearCategoria, eliminarCategoria, obtenerCategorias } from '../../../../services/categoriasService.js'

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
    const [categoriaPendienteEliminar, setCategoriaPendienteEliminar] = useState(null)
    const [eliminandoCategoria, setEliminandoCategoria] = useState(false)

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

    function cambiarModoModal(modo) {
        setModoModal(modo)
        if (modo === 'crear') {
            setCategoriaSeleccionada(null)
        }
    }

    function solicitarEliminacionCategoria(categoria) {
        setError('')
        setCategoriaPendienteEliminar(categoria)
    }

    async function borrarCategoria() {
        if (!categoriaPendienteEliminar) return

        const categoria = categoriaPendienteEliminar
        setEliminandoCategoria(true)
        setError('')

        try {
            await eliminarCategoria(categoria.id)
        } catch (errorEliminacion) {
            setError(mensajeDeError(errorEliminacion, 'No se pudo eliminar la categoría.'))
            return
        } finally {
            setEliminandoCategoria(false)
        }

        setCategorias((actuales) => actuales.filter((elemento) => elemento.id !== categoria.id))
        setCategoriaPendienteEliminar(null)

        try {
            await actualizarListado()
        } catch (errorCarga) {
            setError(mensajeDeError(
                errorCarga,
                'La categoría se eliminó, pero no se pudo actualizar el listado.'
            ))
        }
    }

    return (
        <div className="categorias-page">
            <div className="categorias-page__barra">
                <div className="categorias-page__migas">
                    <span>Administración</span>
                    <span>/</span>
                    <span>Categorías</span>
                </div>
                <div className="categorias-page__cuenta">
                    <strong>Superadmin</strong>
                    <span>Cuenta principal</span>
                </div>
            </div>

            <div className="categorias-page__contenido">
                <div className="categorias-page__titulo">
                    <h1>Categorías de productos</h1>
                    <p>Define y organiza las categorías disponibles para todos los negocios.</p>
                </div>

                {error && !categoriaPendienteEliminar && (
                    <p className="categorias-page__error">{error}</p>
                )}

                <div className="categorias-page__cuerpo">
                    <ListadoCategorias
                        categorias={categorias}
                        cargando={cargando}
                        offset={offset}
                        onBorrar={solicitarEliminacionCategoria}
                        onEditar={editar}
                        pasarPagina={actualizarListado}
                        totalPaginas={totalPaginas}
                        totalRegistros={totalRegistros}
                    />

                    {categoriaPendienteEliminar && (
                        <ModalConfirmacion
                            cargando={eliminandoCategoria}
                            error={error}
                            mensaje={`¿Realmente quieres eliminar la categoría "${categoriaPendienteEliminar.nombre_cat}"?`}
                            onCancelar={() => setCategoriaPendienteEliminar(null)}
                            onConfirmar={borrarCategoria}
                            textoConfirmar="Eliminar"
                            titulo="Confirmar eliminación"
                        />
                    )}

                    <ModalCategorias
                        categoria={categoriaSeleccionada}
                        key={categoriaSeleccionada ? `editar-${categoriaSeleccionada.id}` : 'crear'}
                        modo={modoModal}
                        onCambiarModo={cambiarModoModal}
                        onGuardar={guardarCategoria}
                    />
                </div>
            </div>
        </div>
    )
}
