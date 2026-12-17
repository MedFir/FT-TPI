import './ProductoVertical.css'
import { useLocation } from 'wouter'
import { useState } from 'react'
import { agregarProductoAlCarrito } from '../../../../services/carritoService.js'

export default function ProductoVertical({ producto }) {
    const [, setLocation] = useLocation()
    const [agregado, setAgregado] = useState(false)

    const abrirDetalle = () => setLocation(`/producto/${producto.id}`)
    const agregar = (event) => {
        event.stopPropagation()
        agregarProductoAlCarrito(producto)
        setAgregado(true)
    }

    return(
        <div
            className='ProductoVertical'
            onClick={abrirDetalle}
        >
            <div className="ProductoVerticalContenido">
                <div className="ProductoVerticalImagenContenedor">
                    <img src={producto.imagen_url} alt={producto.nombre} />
                </div>
                <p className="ProductoVerticalNombre">{producto.nombre}</p>
                <p className="ProductoVerticalPuntuacion">★{producto.puntuacion_media}</p>
                <span className="ProductoVerticalPrecio">${producto.precio}</span>
                <div className={producto.esta_disponible ? 'EstaDisponible EstaDisponible--activo' : 'EstaDisponible EstaDisponible--inactivo'}>
                    <div className="EstaDisponibleIndicador"></div>
                    <p className="EstaDisponibleTexto">
                        {producto.esta_disponible ? 'Disponible' : 'No disponible'}
                    </p>
                </div>
                <button type="button" onClick={agregar}>{agregado ? 'Agregado' : '+ Agregar'}</button>
            </div>
        </div>
    )
}