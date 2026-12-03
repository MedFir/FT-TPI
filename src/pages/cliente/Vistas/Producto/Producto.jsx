import './Producto.css'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import TargetaResenas from '../../../../components/resena/Resena.jsx'
import ModalImagen from '../../../../components/resena/ModalImagen.jsx'
import NegocioRectangular from '../../../../components/Negocio/NegocioRectangular/NegocioRectangular.jsx'
import FormularioResenaProducto from '../../../../components/cliente/Producto/FormularioResenaProducto/FormularioResenaProducto.jsx'
import negocios, { getNegocioById } from '../../../../services/negociosService.js'
import resenas from '../../../../services/resenasService.js'
import { obtenerProductos } from '../../../../services/productosService.js'
import { agregarProductoAlCarrito } from '../../../../services/carritoService.js'

export default function Producto() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [carga, setCarga] = useState({ id: null, productos: [], error: false })
    const [imagenModal, setImagenModal] = useState(null)
    const [productoAgregado, setProductoAgregado] = useState(null)

    useEffect(() => {
        let activo = true

        obtenerProductos()
            .then((data) => {
                if (activo) setCarga({ id, productos: data, error: false })
            })
            .catch((error) => {
                console.error('Error al cargar el detalle del producto:', error)
                if (activo) setCarga({ id, productos: [], error: true })
            })

        return () => {
            activo = false
        }
    }, [id])

    if (carga.id !== id) return null

    if (carga.error) {
        return <section className="producto-detalle"><p className="producto-detalle-estado">No se pudo cargar el producto.</p></section>
    }

    const producto = carga.productos.find((item) => Number(item.id) === Number(id))

    if (!producto) {
        return (
            <section className="producto-detalle">
                <div className="productoNoEncontrado">
                    <p>Producto no encontrado.</p>
                </div>
            </section>
        )
    }

    const negocio = getNegocioById(producto.negocio_id)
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
        setLocation(`/carrito/${carritoId}`)
    }

    return (
        <section className="producto-detalle">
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
                    <span aria-hidden="true" />
                    {producto.esta_disponible ? 'Disponible' : 'No disponible'}
                </p>
                <img src={producto.imagen_url} alt={producto.nombre} />
            </div>

            <div className="producto-detalle-informacion">
                <div className="producto-detalle-titulo">
                    <h1>{producto.nombre}</h1>
                    <p aria-label={`Calificación: ${producto.puntuacion_media} de 5`}>
                        <span aria-hidden="true">★</span> {producto.puntuacion_media} ({resenasProducto.length})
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
        </section>
    )
}
