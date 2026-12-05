import './ProductoRectangular.css'
import { useLocation } from 'wouter'
import { getUploadImageUrl } from '../../../../services/api.js'

export default function TargetaProductosRectangular({ producto }){
    const [, setLocation] = useLocation()

    return(
        <div
            className="ProductoRectangular"
            onClick={() => setLocation(`/producto/${producto.id}`)}
        >
            <div className="BodyProductoRectangular">
                <img src={getUploadImageUrl(producto.imagen_url)} alt={producto.nombre} />
            </div>
            <div className="PieProductoRectangular">
                <p className="NombreProductoRectangular" style={{fontSize: "14px"}}>{producto.nombre}</p>
                <p className="PuntuacionProductoRectangular" style={{color: "#F5B400", fontSize: "9px"}}>{producto.puntuacion_media}</p>
                <p className="PrecioProductoRectangular" style={{color: "#F52B3A", fontSize: "13px"}}>${producto.precio}</p>
            </div>
        </div>
    )
}