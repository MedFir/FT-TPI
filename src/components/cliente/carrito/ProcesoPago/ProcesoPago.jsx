import './ProcesoPago.css'
import { useState } from 'react'
import { useLocation, useParams } from 'wouter'
import tarjetas from '../../../../services/tarjetasService.js'
import direcciones from '../../../../services/direccionesService.js'
import { obtenerCarrito, obtenerSubtotal, simularPago } from '../../../../services/carritoService.js'

function etiquetaDireccion(direccion) {
    const domicilio = [direccion.calle, direccion.numero, direccion.piso && `Piso ${direccion.piso}`, direccion.depto && `Depto. ${direccion.depto}`]
        .filter(Boolean)
        .join(' ')
    return `${direccion.nombre_direccion} · ${domicilio}, ${direccion.ciudad}`
}

export default function PagoCarrito() {
    const { id } = useParams()
    const [, setLocation] = useLocation()
    const [, navigate] = useLocation()

    const estaLogueado = Boolean(localStorage.getItem('token'))

    const carrito = obtenerCarrito(id)

    const tarjetaPredeterminada = tarjetas.find((tarjeta) => tarjeta.predeterminada) ?? tarjetas[0]
    const direccionSeleccionada = direcciones.find((direccion) => direccion.seleccionada) ?? direcciones[0]

    const [tarjetaId, setTarjetaId] = useState(() => tarjetaPredeterminada ? String(tarjetaPredeterminada.id) : 'efectivo')
    const [direccionId, setDireccionId] = useState(() => direccionSeleccionada ? String(direccionSeleccionada.id) : '')

    //Si no se logeo el usuario:
    if (!estaLogueado) {
        return (
            <section className="carrito-pagina">
                <div className="pago-no-sesion">
                    <div className="pago-no-sesion-icono">
                        <img src="/clientes/general/usuarioAvatar.png" alt="" />
                    </div>
                    <h2>No has iniciado sesión</h2>
                    <p>Inicia sesión o crea una nueva cuenta para continuar con el proceso de pago.</p>
                    <a className="pago-btn-primario" href="/iniciar-sesion">
                        Iniciar sesión
                    </a>
                    <a className="pago-btn-secundario" href="/registrarse">
                        Crear una nueva cuenta
                    </a>
                </div>
            </section>
        )
    }

    //Si el estado del carrito no se inicio osea no se pago (no deberia verse este componente, ProcesoPago.jsx)
    if (!carrito || carrito.estado !== 'local') {
        return <section className="carrito-pagina"><section className="carrito-detalle"><p className="carrito-vacio">No hay un carrito pendiente de pago.</p></section></section>
    }


    //Evento del formulario para pagar el carrito
    function confirmarPago(event) {
        event.preventDefault()

        const tarjeta = String(tarjetaId) === 'efectivo'
            ? { id: 'efectivo', alias: 'Efectivo' }
            : tarjetas.find((opcion) => String(opcion.id) === String(tarjetaId))

        const direccion = direcciones.find((opcion) => String(opcion.id) === String(direccionId))
        simularPago(carrito.id, tarjeta, direccion)
        setLocation(`/carrito/${carrito.id}/envio`)
    }

    return (
        <section className="carrito-pagina">
            <section className="carrito-detalle">
                <div className="carrito-titulo">
                    <button className="carrito-volver" type="button" onClick={() => setLocation('/carrito')}>‹</button>
                    <h1>Tu carrito <span>|</span> Proceso de pago</h1>
                </div>
                <h2 className="carrito-negocio">{carrito.negocio}</h2>
                <form className="carrito-formulario" onSubmit={confirmarPago}>
                    <div className="carrito-campo-grupo">
                        <div className="carrito-campo">
                            <span>Método de pago:</span>
                            <select
                                id="metodo-pago"
                                value={tarjetaId}
                                onChange={(event) => setTarjetaId(event.target.value)}
                            >
                                <option value="efectivo">Efectivo</option>
                                {tarjetas.map((tarjeta) => (
                                    <option key={tarjeta.id} value={tarjeta.id}>
                                        {tarjeta.alias} · {tarjeta.marca} terminada en {tarjeta.ultimos_digitos}
                                    </option>
                                ))}

                            </select>
                        </div>
                        {tarjetas.length === 0 && (
                            <p className="pago-aviso-perfil">
                                No tienes tarjetas guardadas. <a onClick={()=>navigate("/perfil")}>Agrega una en tu perfil</a>.
                            </p>
                        )}
                    </div>

                    <div className="carrito-campo-grupo">
                        <div className="carrito-campo">
                            <span>Dirección de entrega:</span>
                            <select
                                id="direccion-entrega"
                                value={direccionId}
                                onChange={(event) => setDireccionId(event.target.value)}
                                disabled={direcciones.length === 0}
                            >
                                {direcciones.length === 0 ? (
                                    <option value="">No tienes direcciones guardadas</option>
                                ) : (
                                    direcciones.map((direccion) => (
                                        <option key={direccion.id} value={direccion.id}>{etiquetaDireccion(direccion)}</option>
                                    ))
                                )}
                            </select>
                        </div>
                        {direcciones.length === 0 && (
                            <p className="pago-aviso-perfil">
                                Necesitas una dirección de entrega. <a onClick={()=>navigate("/perfil")}>Agrega una en tu perfil</a>.
                            </p>
                        )}
                    </div>

                    <div className="carrito-resumen">
                        <p className="carrito-subtotal">
                            <span>Total:</span>
                            <strong>${obtenerSubtotal(carrito)}</strong>
                        </p>
                        <button className="carrito-boton-principal" type="submit" disabled={direcciones.length === 0}>
                            Confirmar pago
                        </button>
                    </div>
                </form>
            </section>
        </section>
    )
}