import './Perfil.css'
import { useEffect, useState } from 'react'
import obtenerUsuario, { actualizarUsuario } from '../../../services/usuarioService.js'

function formatearFechaInput(fecha) {
    if (!fecha) return ''
    return String(fecha).slice(0, 10)
}

export default function Perfil() {
    const usuarioInicial = obtenerUsuario()

    const [nombre, setNombre] = useState(usuarioInicial?.nombre || '')
    const [apellido, setApellido] = useState(usuarioInicial?.apellido || '')
    const email = usuarioInicial?.email || ''
    const dni = usuarioInicial?.dni || ''
    const [fechaNacimiento, setFechaNacimiento] = useState(formatearFechaInput(usuarioInicial?.fecha_nacimiento))
    const [imagen, setImagen] = useState(null)
    const [previewUrl, setPreviewUrl] = useState(usuarioInicial?.imagen_url || '/general/usuarioAvatar.png')
    const [guardando, setGuardando] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        if (!imagen) return undefined

        const objectUrl = URL.createObjectURL(imagen)
        setPreviewUrl(objectUrl)

        return () => {
            URL.revokeObjectURL(objectUrl)
        }
    }, [imagen])

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setMensaje('')
        setGuardando(true)

        try {
            let payload

            if (imagen) {
                const formData = new FormData()
                formData.append('nombre', nombre.trim())
                formData.append('apellido', apellido.trim())
                formData.append('fecha_nacimiento', fechaNacimiento)
                formData.append('imagen', imagen)
                payload = formData
            } else {
                payload = {
                    nombre: nombre.trim(),
                    apellido: apellido.trim(),
                    fecha_nacimiento: fechaNacimiento,
                }
            }

            const actualizado = await actualizarUsuario(payload)
            const usuarioGuardado = JSON.parse(localStorage.getItem('usuario') || '{}')
            const nuevoUsuario = {
                ...usuarioGuardado,
                ...actualizado,
                nombre: actualizado?.nombre ?? nombre.trim(),
                apellido: actualizado?.apellido ?? apellido.trim(),
                fecha_nacimiento: actualizado?.fecha_nacimiento ?? fechaNacimiento,
            }
            localStorage.setItem('usuario', JSON.stringify(nuevoUsuario))
            setMensaje('Datos actualizados correctamente.')
            setImagen(null)
        } catch (err) {
            setError(err.message || 'No se pudo actualizar el perfil.')
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="perfil-compartido">
            <div className="perfil-compartido__encabezado">
                <h1>Mi perfil</h1>
                <p>Consulta y actualiza tus datos personales.</p>
            </div>

            <form className="perfil-compartido__tarjeta" onSubmit={handleSubmit}>
                <div className="perfil-compartido__avatar-bloque">
                    <div className="perfil-compartido__avatar">
                        <img src={previewUrl || '/general/usuarioAvatar.png'} alt="" />
                    </div>
                    <div className="perfil-compartido__avatar-acciones">
                        <span className="perfil-compartido__avatar-titulo">Foto de perfil</span>
                        <input
                            type="file"
                            accept="image/*"
                            className="perfil-compartido__archivo"
                            onChange={(e) => setImagen(e.target.files?.[0] || null)}
                        />
                    </div>
                </div>

                <div className="perfil-compartido__campos">
                    <div className="perfil-compartido__campo">
                        <span>Nombre</span>
                        <input
                            type="text"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                        />
                    </div>

                    <div className="perfil-compartido__campo">
                        <span>Apellido</span>
                        <input
                            type="text"
                            value={apellido}
                            onChange={(e) => setApellido(e.target.value)}
                            required
                        />
                    </div>

                    <div className="perfil-compartido__campo">
                        <span>Email</span>
                        <input
                            type="email"
                            value={email}
                            disabled
                        />
                    </div>

                    <div className="perfil-compartido__campo">
                        <span>DNI</span>
                        <input
                            type="text"
                            value={dni}
                            disabled
                        />
                    </div>

                    <div className="perfil-compartido__campo">
                        <span>Fecha de nacimiento</span>
                        <input
                            type="date"
                            value={fechaNacimiento}
                            onChange={(e) => setFechaNacimiento(e.target.value)}
                        />
                    </div>
                </div>

                {error && <p className="perfil-compartido__error">{error}</p>}
                {mensaje && <p className="perfil-compartido__exito">{mensaje}</p>}

                <div className="perfil-compartido__acciones">
                    <button
                        type="submit"
                        className="perfil-compartido__boton"
                        disabled={guardando}
                    >
                        {guardando ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                </div>
            </form>
        </div>
    )
}
