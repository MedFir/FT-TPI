import '../../../../pages/cliente/Vistas/Carrito/Carrito.css'
import './PagoRechazado.css'
import { useLocation, useParams } from 'wouter'
import { obtenerCarrito } from '../../../../services/carritoService.js'

export default function PagoRechazado() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const carrito = obtenerCarrito(id)

    if (!carrito || carrito.estadoPago !== 'rechazado') {
        return (
            <section className="carrito-pagina">
                <section className="carrito-detalle">
                    <p className="carrito-vacio">No se encontró un pago rechazado para este carrito.</p>
                    <button className="carrito-boton-principal" type="button" onClick={() => setLocation('/carrito')}>
                        Volver a mis carritos
                    </button>
                </section>
            </section>
        )
    }

    return (
        <section className="carrito-pagina">
            <section className="carrito-detalle">
                <div className="carrito-titulo">
                    <h1>Tu carrito <span>|</span> Proceso de pago</h1>
                </div>
                <h2 className="carrito-negocio">{carrito.negocio}</h2>
                <div className="carrito-pago-rechazado">
                    <span className="carrito-pago-rechazado-icono" aria-hidden="true">×</span>
                    <h2>¡Ups! Ha ocurrido un error</h2>
                    <p>Si usas una tarjeta, revisa tu saldo e inténtalo más tarde.</p>
                    <button
                        type="button"
                        onClick={() => setLocation(`/carrito/${carrito.id}/pago`)}
                    >
                        Intentar nuevamente
                    </button>
                </div>
            </section>
        </section>
    )
}
