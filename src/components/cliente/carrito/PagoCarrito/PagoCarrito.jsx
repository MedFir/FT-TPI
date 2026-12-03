import '../../../../pages/cliente/Vistas/Carrito/Carrito.css'
import './PagoCarrito.css'
import { useState } from 'react'
import { useLocation, useParams } from 'wouter'
import tarjetas from '../../../../services/tarjetasService.js'
import direcciones from '../../../../services/direccionesService.js'
import { obtenerCarrito, obtenerSubtotal, simularPago } from '../../../../services/carritoService.js'

function moneda(valor) {
    return Number(valor).toLocaleString('es-AR')
}

function etiquetaDireccion(direccion) {
    const domicilio = [direccion.calle, direccion.numero, direccion.piso && `Piso ${direccion.piso}`, direccion.depto && `Depto. ${direccion.depto}`]
        .filter(Boolean)
        .join(' ')
    return `${direccion.nombre_direccion} · ${domicilio}, ${direccion.ciudad}`
}

export default function PagoCarrito() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const carrito = obtenerCarrito(id)
    const tarjetaPredeterminada = tarjetas.find((tarjeta) => tarjeta.predeterminada) ?? tarjetas[0]
    const direccionSeleccionada = direcciones.find((direccion) => direccion.seleccionada) ?? direcciones[0]
    const [tarjetaId, setTarjetaId] = useState(() => tarjetaPredeterminada ? String(tarjetaPredeterminada.id) : '')
    const [direccionId, setDireccionId] = useState(() => direccionSeleccionada ? String(direccionSeleccionada.id) : '')

    if (!carrito || carrito.estado !== 'local') {
        return <section className="carrito-pagina"><section className="carrito-detalle"><p className="carrito-vacio">No hay un carrito pendiente de pago.</p></section></section>
    }

    function confirmarPago(event, forzarRechazo = false) {
        event.preventDefault()
        const tarjeta = tarjetas.find((opcion) => String(opcion.id) === tarjetaId)
        const direccion = direcciones.find((opcion) => String(opcion.id) === direccionId)
        const pagoAprobado = simularPago(carrito.id, tarjeta, direccion, forzarRechazo)
        setLocation(`/carrito/${carrito.id}/${pagoAprobado ? 'completado' : 'rechazado'}`)
    }

    return (
        <section className="carrito-pagina">
            <section className="carrito-detalle">
                <div className="carrito-titulo">
                    <button className="carrito-volver" type="button" aria-label="Volver al carrito" onClick={() => setLocation(`/carrito/${carrito.id}`)}>‹</button>
                    <h1>Tu carrito <span>|</span> Proceso de pago</h1>
                </div>
                <h2 className="carrito-negocio">{carrito.negocio}</h2>
                <form className="carrito-formulario" onSubmit={confirmarPago}>
                    <label className="carrito-campo" htmlFor="metodo-pago">
                        <span>▣ &nbsp; Método de pago:</span>
                        <select
                            id="metodo-pago"
                            value={tarjetaId}
                            onChange={(event) => setTarjetaId(event.target.value)}
                            disabled={tarjetas.length === 0}
                        >
                            {tarjetas.map((tarjeta) => (
                                <option key={tarjeta.id} value={tarjeta.id}>
                                    {tarjeta.alias} · {tarjeta.marca} terminada en {tarjeta.ultimos_digitos}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="carrito-campo" htmlFor="direccion-entrega">
                        <span>♧ &nbsp; Dirección de entrega:</span>
                        <select
                            id="direccion-entrega"
                            value={direccionId}
                            onChange={(event) => setDireccionId(event.target.value)}
                            disabled={direcciones.length === 0}
                        >
                            {direcciones.map((direccion) => (
                                <option key={direccion.id} value={direccion.id}>{etiquetaDireccion(direccion)}</option>
                            ))}
                        </select>
                    </label>
                    <div className="carrito-resumen">
                        <p className="carrito-subtotal">
                            <span>Total:</span>
                            <strong>${moneda(obtenerSubtotal(carrito))}</strong>
                        </p>
                        {(tarjetas.length === 0 || direcciones.length === 0) && (
                            <p className="carrito-vacio">Agrega una tarjeta y una dirección desde tu perfil para continuar.</p>
                        )}
                        <button className="carrito-boton-principal" type="submit" disabled={tarjetas.length === 0 || direcciones.length === 0}>
                            Confirmar pago
                        </button>
                        <button
                            className="carrito-boton-rechazado"
                            type="button"
                            disabled={tarjetas.length === 0 || direcciones.length === 0}
                            onClick={(event) => confirmarPago(event, true)}
                        >
                            Simular pago rechazado
                        </button>
                    </div>
                </form>
            </section>
        </section>
    )
}
