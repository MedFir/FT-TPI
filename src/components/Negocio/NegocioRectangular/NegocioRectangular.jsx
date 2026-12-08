import "./NegocioRectangular.css"
import { useLocation } from "wouter";

export default function NegocioRectangular({ negocio }) {
    const [, setLocation] = useLocation();
    return (
        <div className="NegocioRectangular">
            <div className="NegocioRectangularCabecera">
                <img src={negocio.imagen_url} alt={`Imagen de ${negocio.nombre}`} />
                <div>
                    <p>{negocio.nombre}</p>
                    <p style={{ color: "#F5B400" }}>★{negocio.puntuacion_media ?? 'Nuevo'}</p>
                </div>
            </div>
            <div className="NegocioRectangularPie">
                <button onClick={() => setLocation(`/negocio/${negocio.id}`)}>Ver</button>
            </div>
        </div>
    )
}