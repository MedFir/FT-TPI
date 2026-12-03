import { useState } from 'react'
import obtenerUsuario from '../../../../services/usuarioService.js'
import './FormularioResenaProducto.css'

const puntuaciones = [1, 2, 3, 4, 5]

export default function FormularioResenaProducto({ productoId }) {
    const usuario = obtenerUsuario()
    const [abierto, setAbierto] = useState(true)
    const [texto, setTexto] = useState('')
    const [puntuacion, setPuntuacion] = useState(0)
    const [imagen, setImagen] = useState(null)
    const [errorContenido, setErrorContenido] = useState('')
    const [inputImagenKey, setInputImagenKey] = useState(0)

    if (!usuario) return null

    const limpiarFormulario = () => {
        setTexto('')
        setPuntuacion(0)
        setImagen(null)
        setErrorContenido('')
        setInputImagenKey((key) => key + 1)
    }

    const enviarResena = (event) => {
        event.preventDefault()

        if (!texto.trim() && !imagen) {
            setErrorContenido('Escribe una reseña o adjunta una imagen.')
            return
        }

        setErrorContenido('')
        const resena = {
            puntuacion: Number(puntuacion),
            texto: texto.trim(),
            img: imagen,
            producto_id: Number(productoId),
        }

        console.log('resena', resena)
        limpiarFormulario()
    }

    if (!abierto) {
        return (
            <button
                className="formulario-resena-producto-reabrir"
                type="button"
                onClick={() => setAbierto(true)}
            >
                Escribir una reseña
            </button>
        )
    }

    return (
        <form className="formulario-resena-producto" onSubmit={enviarResena}>
            <h2>¿Quieres escribir una reseña de un producto?</h2>
            <p className="formulario-resena-producto-verificado">
                ¡Eres un comprador verificado de este producto!
            </p>

            <textarea
                aria-label="Texto de la reseña"
                value={texto}
                onChange={(event) => {
                    setTexto(event.target.value)
                    setErrorContenido('')
                }}
                placeholder="Escribe tu reseña aquí... Máx 200 caracteres"
                maxLength={200}
            />
            {errorContenido && <p className="formulario-resena-producto-error">{errorContenido}</p>}

            <div className="formulario-resena-producto-acciones">
                <button className="formulario-resena-producto-enviar" type="submit">
                    Enviar reseña
                </button>
                <button
                    className="formulario-resena-producto-cerrar"
                    type="button"
                    onClick={() => {
                        limpiarFormulario()
                        setAbierto(false)
                    }}
                >
                    Cerrar
                </button>
            </div>

            <div className="formulario-resena-producto-opciones">
                <fieldset className="formulario-resena-producto-puntuacion">
                    {puntuaciones.map((valor) => (
                        <label
                            key={valor}
                            className={puntuacion >= valor ? 'seleccionada' : ''}
                            htmlFor={`resena-puntuacion-${productoId}-${valor}`}
                            aria-label={`${valor} ${valor === 1 ? 'estrella' : 'estrellas'}`}
                        >
                            <input
                                id={`resena-puntuacion-${productoId}-${valor}`}
                                type="radio"
                                name={`resena-puntuacion-${productoId}`}
                                value={valor}
                                aria-label={`${valor} ${valor === 1 ? 'estrella' : 'estrellas'}`}
                                checked={puntuacion === valor}
                                onChange={(event) => setPuntuacion(Number(event.target.value))}
                                required
                            />
                            <span aria-hidden="true">★</span>
                        </label>
                    ))}
                </fieldset>

                <input
                    key={inputImagenKey}
                    id={`resena-imagen-${productoId}`}
                    className="formulario-resena-producto-input-imagen"
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                        setImagen(event.target.files?.[0] ?? null)
                        setErrorContenido('')
                    }}
                />
                <label
                    htmlFor={`resena-imagen-${productoId}`}
                    className="formulario-resena-producto-adjuntar"
                >
                    {imagen ? imagen.name : 'Adjuntar imagen'}
                </label>
            </div>
        </form>
    )
}
