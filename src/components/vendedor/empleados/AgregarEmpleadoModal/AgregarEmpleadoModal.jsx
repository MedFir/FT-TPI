import { useState } from 'react'
import { enviarSolicitudEmpleado } from '../../../../services/solicitudesService'
import './AgregarEmpleadoModal.css'

// Boton y modal para enviar una solicitud de vinculacion a un empleado
export default function AgregarEmpleadoModal({ negocios, negocioSeleccionadoId, onSolicitudEnviada }) {
    const [mostrarModal, setMostrarModal] = useState(false)
    const [email, setEmail] = useState('')
    const [negocioSolicitudId, setNegocioSolicitudId] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    function abrirModal() {
        setEmail('')
        setError('')
        setNegocioSolicitudId(negocioSeleccionadoId || (negocios[0] ? String(negocios[0].id) : ''))
        setMostrarModal(true)
    }

    async function handleSubmit(e) {
        e.preventDefault()
        const emailLimpio = email.trim()
        if (!emailLimpio) {
            setError('Ingresá el correo del empleado.')
            return
        }
        if (!negocioSolicitudId) {
            setError('Seleccioná un negocio.')
            return
        }

        try {
            setEnviando(true)
            setError('')
            await enviarSolicitudEmpleado(emailLimpio, Number(negocioSolicitudId))
            const negocioDestino = negocios.find(
                (n) => String(n.id) === String(negocioSolicitudId)
            )
            setMostrarModal(false)
            onSolicitudEnviada(
                negocioSolicitudId,
                `Solicitud enviada a ${emailLimpio}${negocioDestino ? ` para ${negocioDestino.nombre}` : ''}.`
            )
        } catch (err) {
            setError(
                err.response?.data?.error || 'No se pudo enviar la solicitud al empleado.'
            )
        } finally {
            setEnviando(false)
        }
    }

    return (
        <div className="agregar-empleado">
            <button
                type="button"
                className="agregar-empleado__btn"
                onClick={abrirModal}
                disabled={negocios.length === 0}
            >
                + Agregar empleado
            </button>

            {mostrarModal && (
                <div className="agregar-empleado__modal-fondo">
                    <form className="agregar-empleado__modal" onSubmit={handleSubmit}>
                        <h3 className="agregar-empleado__modal-titulo">Agregar empleado</h3>
                        <p className="agregar-empleado__modal-texto">
                            Ingresá el correo del empleado y elegí el negocio que administrará para
                            enviarle una solicitud de vinculación.
                        </p>

                        <div className="agregar-empleado__modal-campo">
                            <span className="agregar-empleado__modal-label">
                                Correo electrónico
                            </span>
                            <input
                                type="email"
                                className="agregar-empleado__modal-input"
                                placeholder="empleado@correo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className="agregar-empleado__modal-campo">
                            <span className="agregar-empleado__modal-label">Negocio</span>
                            <select
                                className="agregar-empleado__modal-input"
                                value={negocioSolicitudId}
                                onChange={(e) => setNegocioSolicitudId(e.target.value)}
                            >
                                {negocios.map((negocio) => (
                                    <option key={negocio.id} value={String(negocio.id)}>
                                        {negocio.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {error && <p className="agregar-empleado__modal-error">{error}</p>}

                        <div className="agregar-empleado__modal-acciones">
                            <button
                                type="button"
                                className="agregar-empleado__modal-cancelar"
                                onClick={() => setMostrarModal(false)}
                                disabled={enviando}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="agregar-empleado__modal-enviar"
                                disabled={enviando}
                            >
                                {enviando ? 'Enviando...' : 'Enviar solicitud'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}
