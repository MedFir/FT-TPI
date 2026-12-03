import '../../../../pages/cliente/Vistas/Carrito/Carrito.css'
import './CompraCompletada.css'
import { useLocation, useParams } from 'wouter'
import { obtenerCarrito } from '../../../../services/carritoService.js'

export default function CompraCompletada() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const carrito = obtenerCarrito(id)

    return (
        <section className="carrito-pagina">
            <section className="carrito-detalle">
                <div className="carrito-titulo">
                    <h1>Tu carrito <span>|</span> Proceso de pago</h1>
                </div>
                <h2 className="carrito-negocio">{carrito?.negocio ?? 'Compra'}</h2>
                <div className="carrito-mensaje-exito">
                    <span className="carrito-exito-icono" aria-hidden="true">✓</span>
                    <h2>¡Compra realizada exitosamente!</h2>
                    <p>Ahora puedes ver el seguimiento de envío</p>
                    <button type="button" onClick={() => setLocation(`/carrito/${id}/seguimiento`)}>
                        Ver seguimiento de envío
                    </button>
                </div>
            </section>
        </section>
    )
}
