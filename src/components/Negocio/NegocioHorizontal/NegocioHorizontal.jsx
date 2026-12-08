import { Link } from 'wouter'
import { obtenerEstadoHorarioNegocio } from '../../../services/negociosService.js'
import './NegocioHorizontal.css'

export default function NegocioHorizontal({ negocio }) {
    const { abierto, texto: textoHorario } = obtenerEstadoHorarioNegocio(negocio)
    const puntuacion = negocio.puntuacion_media ?? 'Nuevo'
    const valoraciones = negocio.cantidad_valoraciones ?? 0

    return (
        <div className="cliente-negocio-horizontal">
            <div className="cliente-negocio-horizontal-imagen">
                <img src={negocio.imagen_url} alt="" />
            </div>
            <div className="cliente-negocio-horizontal-detalle">
                <h2>{negocio.nombre}</h2>
                <p className="cliente-negocio-horizontal-calificacion">
                    <span>★</span>
                    {puntuacion} ({valoraciones})
                </p>
                <p className={`cliente-negocio-horizontal-estado ${abierto ? 'abierto' : 'cerrado'}`}>
                    <span />
                    {textoHorario}
                </p>
            </div>
            <div className="cliente-negocio-horizontal-ver-container">
                <Link className="cliente-negocio-horizontal-ver" href={`/negocio/${negocio.id}`}>
                    Ver negocio
                </Link>
            </div>
        </div>
    )
}