import { useState, useRef, useEffect } from 'react'
import obtenerUsuario from '../../../../services/usuarioService.js'
import { crearResena } from '../../../../services/resenasService.js'
import './FormularioResenaProducto.css'

const puntuaciones = [1, 2, 3, 4, 5]

export default function FormularioResenaProducto({ productoId, onResenaCreada }) {
    const usuario = obtenerUsuario()
    const [abierto, setAbierto] = useState(true)
    const [texto, setTexto] = useState('')
    const [puntuacion, setPuntuacion] = useState(0)
    const [imagen, setImagen] = useState(null)
    const inputImagenRef = useRef(null)
    const [errorContenido, setErrorContenido] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [inputImagenKey, setInputImagenKey] = useState(0)

    const previewUrl = imagen ? URL.createObjectURL(imagen) : ''

    useEffect(() => {
        if (!previewUrl) return

        return () => {
            URL.revokeObjectURL(previewUrl)
        }
    }, [previewUrl])

    if (!usuario) return null
    
    const limpiarFormulario = () => {
        setTexto('')
        setPuntuacion(0)
        setImagen(null)
        setErrorContenido('')
        setInputImagenKey((key) => key + 1)
    }

    const enviarResena = async (event) => {
        event.preventDefault()
        setMensajeExito('')

        const textoLimpio = texto.trim()

        if (!puntuacion || puntuacion < 1 || puntuacion > 5) {
            setErrorContenido('Selecciona una puntuación entre 1 y 5 estrellas.')
            return
        }

        if (!textoLimpio && !imagen) {
            setErrorContenido('Escribe una reseña o adjunta una imagen.')
            return
        }

        if (textoLimpio.length > 200) {
            setErrorContenido('El texto debe tener como máximo 200 caracteres.')
            return
        }

        setErrorContenido('')
        setEnviando(true)

        try {
            // Uso FormData solo si se adjuntó imagen; si no, envío JSON
            let payload
            if (imagen) {
                payload = new FormData()
                payload.append('puntuacion', Number(puntuacion))
                payload.append('texto', textoLimpio)
                payload.append('producto_id', Number(productoId))
                payload.append('imagen', imagen)
            } else {
                payload = {
                    puntuacion: Number(puntuacion),
                    texto: textoLimpio,
                    producto_id: Number(productoId),
                }
            }

            const respuesta = await crearResena(payload)
            limpiarFormulario()
            setMensajeExito(respuesta?.message || 'Reseña creada con éxito')
            onResenaCreada?.(respuesta)
        } catch (error) {
            setErrorContenido(error.message || 'No se pudo enviar la reseña.')
        } finally {
            setEnviando(false)
        }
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

            {previewUrl && (
                <img className="formulario-resena-producto-preview" src={previewUrl} alt="" />
            )}

            <textarea
                value={texto}
                onChange={(event) => {
                    setTexto(event.target.value)
                    setErrorContenido('')
                    setMensajeExito('')
                }}
                placeholder="Escribe tu reseña aquí... Máx 200 caracteres"
                maxLength={200}
            />
            {errorContenido && <p className="formulario-resena-producto-error">{errorContenido}</p>}
            {mensajeExito && <p>{mensajeExito}</p>}

            <div className="formulario-resena-producto-acciones">
                <button className="formulario-resena-producto-enviar" type="submit" disabled={enviando}>
                    {enviando ? 'Enviando...' : 'Enviar reseña'}
                </button>
                <button
                    className="formulario-resena-producto-cerrar"
                    type="button"
                    onClick={() => {
                        limpiarFormulario()
                        setMensajeExito('')
                        setAbierto(false)
                    }}
                >
                    Cerrar
                </button>
            </div>

            <div className="formulario-resena-producto-opciones">
                <fieldset className="formulario-resena-producto-puntuacion">
                    {puntuaciones.map((valor) => (
                        <span
                            key={valor}
                            className={
                                puntuacion >= valor
                                    ? 'formulario-resena-producto-estrella seleccionada'
                                    : 'formulario-resena-producto-estrella'
                            }
                            onClick={() => setPuntuacion(valor)}
                        >
                            <input
                                id={`resena-puntuacion-${productoId}-${valor}`}
                                type="radio"
                                name={`resena-puntuacion-${productoId}`}
                                value={valor}
                                checked={puntuacion === valor}
                                onChange={(event) => setPuntuacion(Number(event.target.value))}
                            />
                            <span>★</span>
                        </span>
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
                    ref={inputImagenRef}
                />
                <span
                    className="formulario-resena-producto-adjuntar"
                    onClick={() => inputImagenRef.current?.click()}
                >
                    {imagen ? imagen.name : 'Adjuntar imagen'}
                </span>
            </div>
        </form>
    )
}
