import { useState } from 'react'
import './modalCategorias.css'

function obtenerMensajeError(error) {
    const mensajeApi = error?.response?.data?.message ?? error?.response?.data?.error
    console.log(mensajeApi)
    if (typeof mensajeApi === 'string' && mensajeApi.trim()) {
        return mensajeApi
    }

    return 'No se pudo guardar la categoría. Inténtalo nuevamente.'
}

export default function ModalCategorias({ categoria, modo, onCambiarModo, onGuardar }) {
    const [nombre, setNombre] = useState(categoria?.nombre_cat ?? '')
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')
    const creando = modo === 'crear' || !categoria

    async function manejarEnvio(event) {
        event.preventDefault()
        const nombreLimpio = nombre.trim()

        if (!nombreLimpio) {
            setError('El nombre de la categoría es obligatorio.')
            return
        }

        setError('')
        setGuardando(true)

        try {
            await onGuardar(nombreLimpio)
            if (creando) {
                setNombre('')
            }
            
        } catch (errorGuardado) {
            setError(obtenerMensajeError(errorGuardado))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="modal-categorias">
            <section className="modal-categorias__panel">
                <h2 id="modal-categoria-titulo">
                    {creando ? 'Crear categoría' : 'Editar categoría'}
                </h2>

                <form className="modal-categorias__formulario" onSubmit={manejarEnvio}>
                    <label className="modal-categorias__solo-lectores" htmlFor="modal-categoria-nombre">
                        Nombre de la categoría
                    </label>
                    <input
                        id="modal-categoria-nombre"
                        onChange={(event) => setNombre(event.target.value)}
                        placeholder="Nombre de la categoría"
                        type="text"
                        value={nombre}
                    />

                    {error && <p className="modal-categorias__error">{error}</p>}

                    <button className="modal-categorias__guardar" disabled={guardando} type="submit">
                        {guardando
                            ? 'Guardando...'
                            : creando
                                ? 'Crear categoría'
                                : 'Confirmar cambios'}
                    </button>
                </form>
            </section>

            {!creando && (
                <button
                    className="modal-categorias__cambiar-modo"
                    onClick={() => onCambiarModo('crear')}
                    type="button"
                >
                    Cancelar
                </button>
            )}
        </div>
    )
}
