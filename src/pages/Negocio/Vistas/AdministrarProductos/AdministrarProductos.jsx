import { useEffect, useState } from 'react'
import {
    obtenerProductosPorNegocio,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
} from '../../../../services/productosService.js'
import { obtenerCategorias } from '../../../../services/categoriasService.js'
import ProductoTarjeta from '../../../../components/Negocio/ProductoTarjeta/ProductoTarjeta.jsx'
import ProductoForm from '../../../../components/Negocio/ProductoForm/ProductoForm.jsx'
import './AdministrarProductos.css'

export default function AdministrarProductos({ negocioId }) {
    const [productos, setProductos] = useState([])
    const [categorias, setCategorias] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [guardando, setGuardando] = useState(false)

    // Filtros
    const [busqueda, setBusqueda] = useState('')
    const [orden, setOrden] = useState('precio_asc')
    const [categoriaFiltro, setCategoriaFiltro] = useState('')
    const [precioMin, setPrecioMin] = useState('')
    const [precioMax, setPrecioMax] = useState('')

    // Panel lateral (crear / editar) y modal de confirmación
    const [formAbierto, setFormAbierto] = useState(false)
    const [productoEditando, setProductoEditando] = useState(null)
    const [productoAEliminar, setProductoAEliminar] = useState(null)

    // Obtengo los productos y categorías al montar el componente
    async function cargarDatos() {
        if (!negocioId) {
            setCargando(false)
            return
        }
        try {
            setError('')
            const prods = await obtenerProductosPorNegocio(negocioId)
            const catsResp = await obtenerCategorias(1, 100)
            setProductos(prods)
            setCategorias(catsResp.data || [])
        } catch (err) {
            setError(err.message || 'No se pudieron cargar los productos.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarDatos()
    }, [negocioId])

    // Función para obtener el nombre de la categoría dado su ID
    function obtenerNombreCategoria(categoriaId) {
        const cat = categorias.find((c) => Number(c.id) === Number(categoriaId))
        return cat ? cat.nombre_cat || cat.nombre : ''
    }

    const productosFiltrados = productos
        .filter((p) => {
            // filtro por nombre
            if (busqueda.trim() && !p.nombre.includes(busqueda.trim())) {
                return false
            }
            // filtro por categoría
            if (categoriaFiltro && Number(p.categoria_id) !== Number(categoriaFiltro)) {
                return false
            }
            // filtro por rango de precio
            const precio = Number(p.precio)
            if (precioMin !== '' && precio < Number(precioMin)) return false
            if (precioMax !== '' && precio > Number(precioMax)) return false
            return true
        })
        // sort por precio según el orden seleccionado
        .sort((a, b) => {
            const pa = Number(a.precio)
            const pb = Number(b.precio)
            return orden === 'precio_desc' ? pb - pa : pa - pb
        })

    function abrirCrear() {
        setProductoEditando(null)
        setFormAbierto(true)
    }

    function abrirEditar(producto) {
        setProductoEditando(producto)
        setFormAbierto(true)
    }

    function cerrarForm() {
        setFormAbierto(false)
        setProductoEditando(null)
    }

    // Función para guardar un producto (crear o actualizar)
    async function handleGuardar(formData, productoId) {
        try {
            setGuardando(true)
            setError('')
            formData.append('negocio_id', String(negocioId))
            // Si hay un productoId, actualizo; si no, creo uno nuevo
            if (productoId) {
                await actualizarProducto(productoId, formData)
            } else {
                await crearProducto(formData)
            }
            await cargarDatos()
            cerrarForm()
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'No se pudo guardar el producto.')
        } finally {
            setGuardando(false)
        }
    }

    // Función para confirmar la eliminación de un producto
    async function confirmarEliminar() {
        if (!productoAEliminar) return
        try {
            setError('')
            await eliminarProducto(productoAEliminar.id)
            // Si el producto que se estaba editando es el mismo que se eliminó, cierro el formulario
            if (productoEditando?.id === productoAEliminar.id) {
                cerrarForm()
            }
            // Actualizo la lista de productos eliminando el producto eliminado
            setProductos((prev) => prev.filter((p) => p.id !== productoAEliminar.id))
            setProductoAEliminar(null)
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'No se pudo eliminar el producto.')
        }
    }

    return (
        <div className="administrar-productos">
            <div className="administrar-productos__filtros">
                <div className="administrar-productos__buscador">
                    <img
                        src="/NavbarCliente/explorar.png"
                        alt="Buscar"
                        style={{ width: '18px', height: '18px', objectFit: 'contain', opacity: 0.6 }}
                    />
                    <input
                        type="text"
                        placeholder="Buscar por nombre"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                <div className="administrar-productos__filtro-grupo">
                    <span>Ordenar por:</span>
                    <select
                        className="administrar-productos__select"
                        value={orden}
                        onChange={(e) => setOrden(e.target.value)}
                    >
                        <option value="precio_asc">Precio: Del más bajo al más alto</option>
                        <option value="precio_desc">Precio: Del más alto al más bajo</option>
                    </select>
                </div>

                <div className="administrar-productos__filtro-grupo">
                    <span>Filtrar por categoría:</span>
                    <select
                        className="administrar-productos__select"
                        value={categoriaFiltro}
                        onChange={(e) => setCategoriaFiltro(e.target.value)}
                    >
                        <option value="">Todas</option>
                        {categorias.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.nombre_cat || cat.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="administrar-productos__filtro-grupo">
                    <span>Rango de precio:</span>
                    <div className="administrar-productos__rango">
                        <input
                            type="number"
                            min="0"
                            placeholder="Mínimo"
                            value={precioMin}
                            onChange={(e) => setPrecioMin(e.target.value)}
                        />
                        <span>-</span>
                        <input
                            type="number"
                            min="0"
                            placeholder="Máximo"
                            value={precioMax}
                            onChange={(e) => setPrecioMax(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Mostrar mensaje de error si existe */}
            {error && (
                <div className="administrar-productos__estado administrar-productos__estado--error">
                    {error}
                </div>
            )}

            {/* Mostrar mensaje de carga si está cargando */}
            {cargando ? (
                <div className="administrar-productos__estado">Cargando productos...</div>
            ) : (
                <div
                    className={`administrar-productos__contenido ${
                        formAbierto ? 'administrar-productos__contenido--con-form' : ''
                    }`}
                >
                    {/* Mostrar productos filtrados */}
                    <div className="administrar-productos__grid">
                        <button
                            type="button"
                            className="agregar-producto-card"
                            onClick={abrirCrear}
                        >
                            <span className="agregar-producto-card__mas">+</span>
                            <span className="agregar-producto-card__texto">Agregar producto</span>
                        </button>

                        {/* Mostrar productos filtrados */}
                        {productosFiltrados.map((producto) => (
                            <ProductoTarjeta
                                key={producto.id}
                                producto={producto}
                                nombreCategoria={obtenerNombreCategoria(producto.categoria_id)}
                                seleccionado={formAbierto && productoEditando?.id === producto.id}
                                onEditar={abrirEditar}
                                onEliminar={setProductoAEliminar}
                            />
                        ))}
                    </div>

                    {/* Panel de formulario */}
                    {formAbierto && (
                        <div className="administrar-productos__panel-form">
                            <ProductoForm
                                producto={productoEditando}
                                categorias={categorias}
                                guardando={guardando}
                                onGuardar={handleGuardar}
                                onCancelar={cerrarForm}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Modal de confirmación de eliminación */}
            {productoAEliminar && (
                <div className="modal-confirmacion-overlay" onClick={() => setProductoAEliminar(null)}>
                    <div className="modal-confirmacion" onClick={(e) => e.stopPropagation()}>
                        <h3>¿Eliminar producto?</h3>
                        <p>
                            Se eliminará <strong>{productoAEliminar.nombre}</strong> de tu catálogo.
                        </p>
                        <div className="modal-confirmacion__acciones">
                            <button
                                type="button"
                                className="modal-confirmacion__btn modal-confirmacion__btn--cancelar"
                                onClick={() => setProductoAEliminar(null)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="modal-confirmacion__btn modal-confirmacion__btn--confirmar"
                                onClick={confirmarEliminar}
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
