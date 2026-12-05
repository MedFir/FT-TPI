import './ProductoHorizontal.css'
import { useLocation } from 'wouter'
import { useState } from 'react'
import { agregarProductoAlCarrito } from '../../../../services/carritoService.js'
import { getUploadImageUrl } from '../../../../services/api.js'

export default function ProductoHorizontal({ producto }) {
    const [, setLocation] = useLocation()
    const [agregado, setAgregado] = useState(false)

    const abrirDetalle = () => setLocation(`/producto/${producto.id}`)
    const agregar = (event) => {
        event.stopPropagation()
        agregarProductoAlCarrito(producto)
        setAgregado(true)
    }

    return (
        <div
            className="cliente-producto-horizontal"
            onClick={abrirDetalle}
        >
            <div className="cliente-producto-horizontal-imagen">
                {producto.imagen_url && <img src={getUploadImageUrl(producto.imagen_url)} alt={producto.imagen_url} />}
            </div>
            <div className="cliente-producto-horizontal-detalle">
                <h2>{producto.nombre}</h2>
                <p className="cliente-producto-horizontal-negocio">{producto.descripcion}</p>
                <p className="cliente-producto-horizontal-calificacion">
                    <span>★</span> {producto.puntuacion_media}
                </p>
                <p className="cliente-producto-horizontal-disponibilidad">
                    <span />
                    {producto.esta_disponible ? 'Disponible' : 'No disponible'}
                </p>
                <p className="cliente-producto-horizontal-precio">
                    ${producto.precio.toLocaleString('es-AR')}
                </p>
            </div>
            <button
                className="cliente-producto-horizontal-agregar"
                type="button"
                onClick={agregar}
            >
                {agregado ? 'Agregado' : '+ Agregar'}
            </button>
        </div>
    )
}
