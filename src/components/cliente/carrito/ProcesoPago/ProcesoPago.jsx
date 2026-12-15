import './ProcesoPago.css'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import { obtenerTarjetas } from '../../../../services/tarjetasService.js'
import { obtenerUbicaciones, guardarUbicacionSeleccionada } from '../../../../services/direccionesService.js'
import { obtenerCarrito, obtenerSubtotal, simularPago } from '../../../../services/carritoService.js'

// arma el texto legible de cada direccion para el selector
function etiquetaDireccion(direccion) {
    const domicilio = [
        direccion.calle,
        direccion.numero,
        direccion.piso && `Piso ${direccion.piso}`,
        direccion.depto && `Depto. ${direccion.depto}`,
    ]
        .filter(Boolean)
        .join(' ')
    return `${direccion.nombre_direccion} · ${domicilio}, ${direccion.ciudad}`
}

export default function PagoCarrito() {
    const { id } = useParams()
    const [, setLocation] = useLocation()

    const estaLogueado = Boolean(localStorage.getItem('token'))
    const carrito = obtenerCarrito(id)

    const [tarjetas, setTarjetas] = useState([])
    const [direcciones, setDirecciones] = useState([])
    const [tarjetaId, setTarjetaId] = useState('efectivo')
    const [direccionId, setDireccionId] = useState('')

    // carga las ubicaciones y tarjetas del usuario y deja seleccionada la activa
    useEffect(() => {
        if (!estaLogueado) return

        obtenerTarjetas()
            .then((data) => {
                setTarjetas(data)
                const predeterminada = data.find((tarjeta) => tarjeta.predeterminada) ?? data[0]
                if (predeterminada) {
                    setTarjetaId(String(predeterminada.id))
                }
            })
            .catch(() => {
                setTarjetas([])
            })

        obtenerUbicaciones()
            .then((data) => {
                setDirecciones(data)
                const seleccionada = data.find((direccion) => direccion.seleccionada) ?? data[0]
                setDireccionId(seleccionada ? String(seleccionada.id) : '')
            })
            .catch(() => {
                setDirecciones([])
                setDireccionId('')
            })
    }, [estaLogueado])

    // actualiza la direccion elegida en el estado y en localStorage
    function handleCambiarDireccion(event) {
        const nuevoId = event.target.value
        setDireccionId(nuevoId)
        if (nuevoId) {
            guardarUbicacionSeleccionada(nuevoId)
        }
    }

    // si el usuario no inicio sesion muestra el aviso correspondiente
    if (!estaLogueado) {
        return (
            <div className="carrito-pagina">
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
            </div>
        )
    }

    // si no existe un carrito pendiente de pago muestra el mensaje vacio
    if (!carrito || carrito.estado !== 'local') {
        return (
            <div className="carrito-pagina">
                <div className="carrito-detalle">
                    <p className="carrito-vacio">No hay un carrito pendiente de pago.</p>
                </div>
            </div>
        )
    }

    // procesa el formulario para confirmar el pago del carrito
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
        <div className="carrito-pagina">
            <div className="carrito-detalle">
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
                                No tienes tarjetas guardadas. <a onClick={() => setLocation('/perfil')}>Agrega una en tu perfil</a>.
                            </p>
                        )}
                    </div>

                    <div className="carrito-campo-grupo">
                        <div className="carrito-campo">
                            <span>Dirección de entrega:</span>
                            <select
                                id="direccion-entrega"
                                value={direccionId}
                                onChange={handleCambiarDireccion}
                                disabled={direcciones.length === 0}
                            >
                                {direcciones.length === 0 ? (
                                    <option value="">No tienes direcciones guardadas</option>
                                ) : (
                                    direcciones.map((direccion) => (
                                        <option key={direccion.id} value={direccion.id}>
                                            {etiquetaDireccion(direccion)}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>
                        {direcciones.length === 0 && (
                            <p className="pago-aviso-perfil">
                                Necesitas una dirección de entrega. <a onClick={() => setLocation('/perfil')}>Agrega una en tu perfil</a>.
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
            </div>
        </div>
    )
}