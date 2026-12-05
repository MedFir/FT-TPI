import './ProductoVertical.css'
import { useLocation } from 'wouter'
import { useState } from 'react'
import { agregarProductoAlCarrito } from '../../../../services/carritoService.js'
import { getUploadImageUrl } from '../../../../services/api.js'

export default function ProductoVertical({producto}){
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
                <img src={getUploadImageUrl(producto.imagen_url)} alt={producto.nombre} />
                <p className="ProductoVerticalNombre" style={{color:"#242424", fontWeight:"bold", minHeight:"30px"}}>{producto.nombre}</p>
                <p style={{color:"#77706C"}}>{producto.negocio_id}</p>
                <p style={{color:"#F5B400", fontWeight:"bold", marginTop: "3px", marginBottom: "3px"}}>★{producto.puntuacion_media}</p>
                <span style={{color:"#F52B3A"}}>${producto.precio}</span>
                <div className='EstaDisponible'>
                    <div style={{backgroundColor: producto.esta_disponible ? "#25A55B" : "#F52B3A"}}></div>
                    <p style={{color: producto.esta_disponible ? "#25A55B" : "#F52B3A"}}>Disponible</p>
                </div>
                <button type="button" onClick={agregar}>{agregado ? 'Agregado' : '+ Agregar'}</button>
            </div>
        </div>
    )
}