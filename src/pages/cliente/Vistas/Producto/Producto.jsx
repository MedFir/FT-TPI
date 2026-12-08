import './Producto.css'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import TargetaResenas from '../../../../components/resena/Resena.jsx'
import ModalImagen from '../../../../components/resena/ModalImagen.jsx'
import NegocioRectangular from '../../../../components/Negocio/NegocioRectangular/NegocioRectangular.jsx'
import FormularioResenaProducto from '../../../../components/cliente/Producto/FormularioResenaProducto/FormularioResenaProducto.jsx'
import { obtenerNegocios, getNegocioById } from '../../../../services/negociosService.js'
import resenas from '../../../../services/resenasService.js'
import { obtenerProductos } from '../../../../services/productosService.js'
import { agregarProductoAlCarrito } from '../../../../services/carritoService.js'

export default function Producto() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [productos, setProductos] = useState([])
    const [error, setError] = useState(false)
    const [negocios, setNegocios] = useState([])
    const [negocio, setNegocio] = useState(null)
    const [imagenModal, setImagenModal] = useState(null)
    const [productoAgregado, setProductoAgregado] = useState(null)

    useEffect(() => {
        let activo = true

        obtenerProductos()
            .then((data) => {
                if (activo) setProductos(data)
            })
            .catch((error) => {
                console.error('Error al cargar el detalle del producto:', error)
                if (activo) setError(true)
            })

        return () => {
            activo = false
        }
    }, [id])

    useEffect(() => {
        let activo = true

        obtenerNegocios()
            .then((data) => {
                if (activo) setNegocios(data)
            })
            .catch((error) => {
                console.error('Error al cargar negocios destacados:', error)
            })

        return () => {
            activo = false
        }
    }, [])

    const producto = productos.find((item) => Number(item.id) === Number(id))

    useEffect(() => {
        if (!producto?.negocio_id) {
            setNegocio(null)
            return
        }

        let activo = true
        setNegocio(null)

        getNegocioById(producto.negocio_id)
            .then((data) => {
                if (activo) setNegocio(data)
            })
            .catch((error) => {
                console.error('Error al cargar el negocio del producto:', error)
                if (activo) setNegocio(null)
            })

        return () => {
            activo = false
        }
    }, [producto?.negocio_id])

    if (error) {
        return <div className="producto-detalle"><p className="producto-detalle-estado">No se pudo cargar el producto.</p></div>
    }

    if (!producto) {
        return (
            <div className="producto-detalle">
                <div className="productoNoEncontrado">
                    <p>Producto no encontrado.</p>
                </div>
            </div>
        )
    }

    const resenasProducto = resenas.filter(
        (resena) => Number(resena.producto_id) === Number(producto.id) && !resena.eliminado
    )
    const negociosDestacados = negocios.slice(0, 3)

    const agregarAlCarrito = () => {
        agregarProductoAlCarrito(producto)
        setProductoAgregado(producto.id)
    }

    const comprarAhora = () => {
        const carritoId = agregarProductoAlCarrito(producto)
        setLocation(`/carrito/${carritoId}/pago`)
    }

    return (
        <div className="producto-detalle">
            <div className="producto-detalle-negocio">
                {negocio?.imagen_url && <img src={negocio.imagen_url} alt="" />}
                <p>{negocio?.nombre ?? `Negocio ${producto.negocio_id}`}</p>
                {negocio && (
                    <button type="button" onClick={() => setLocation(`/negocio/${negocio.id}`)}>
                        Ver local
                    </button>
                )}
            </div>

            <div className="producto-detalle-imagen">
                <p className={producto.esta_disponible ? 'producto-detalle-disponible' : 'producto-detalle-no-disponible'}>
                    <span />
                    {producto.esta_disponible ? 'Disponible' : 'No disponible'}
                </p>
                <img src={producto.imagen_url} alt={producto.nombre} />
            </div>

            <div className="producto-detalle-informacion">
                <div className="producto-detalle-titulo">
                    <h1>{producto.nombre}</h1>
                    <p>
                        <span>★</span> {producto.puntuacion_media} ({resenasProducto.length})
                    </p>
                </div>
                <p className="producto-detalle-precio">${Number(producto.precio).toLocaleString('es-AR')}</p>
                <p className="producto-detalle-descripcion">{producto.descripcion}</p>
                <div className="producto-detalle-acciones">
                    <button className="producto-detalle-agregar" type="button" onClick={agregarAlCarrito}>
                        {productoAgregado === producto.id ? 'Agregado al carrito' : '+ Agregar al carrito'}
                    </button>
                    <button className="producto-detalle-comprar" type="button" onClick={comprarAhora}>¡Comprar ahora!</button>
                </div>
            </div>

            <FormularioResenaProducto productoId={producto.id} />

            <div className="producto-detalle-resenas">
                <h2>Reseñas que importan</h2>
                {resenasProducto.length > 0 ? (
                    <div className="producto-detalle-resenas-lista">
                        {resenasProducto.map((resena) => (
                            <TargetaResenas
                                key={resena.id}
                                resena={resena}
                                alternarModal={() => setImagenModal(resena.img_comentario)}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="producto-detalle-sin-resenas">Todavía no hay reseñas para este producto.</p>
                )}
            </div>

            <div className="producto-detalle-negocios">
                <h2>Negocios destacados</h2>
                <div className="producto-detalle-negocios-lista">
                    {negociosDestacados.map((negocioDestacado) => (
                        <NegocioRectangular key={negocioDestacado.id} negocio={negocioDestacado} />
                    ))}
                </div>
            </div>

            {imagenModal && (
                <ModalImagen
                    imagen={imagenModal}
                    alternarModal={() => setImagenModal(null)}
                />
            )}
        </div>
    )
}
