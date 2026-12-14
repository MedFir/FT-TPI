import { useEffect, useState } from 'react'
import { Link, useLocation } from 'wouter'
import { registrarUsuario } from '../../services/authService'
import '../Registro/Registro.css'
import './RegistroMiembrosComerciales.css'

export default function RegistroMiembrosComerciales () {
  const [rolId, setRolId] = useState(2)
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [dni, setDni] = useState('')
  const [email, setEmail] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [password, setPassword] = useState('')
  const [archivoImagen, setArchivoImagen] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('/clientes/general/usuarioAvatar.png')
  const [error, setError] = useState('')
  const [, setLocation] = useLocation()

  // Genera una URL temporal cuando se elige una imagen o vuelve al avatar por defecto
  useEffect(() => {
    if (!archivoImagen) {
      setPreviewUrl('/clientes/general/usuarioAvatar.png')
      return
    }

    const urlTemporal = URL.createObjectURL(archivoImagen)
    setPreviewUrl(urlTemporal)

    return () => {
      URL.revokeObjectURL(urlTemporal)
    }
  }, [archivoImagen])

  // permite solo numeros en el campo dni
  const soloNumeros = (valor) => valor.replace(/\D/g, '')

  // filtra el input de dni para aceptar solo digitos
  const handleDniChange = (event) => {
    setDni(soloNumeros(event.target.value))
  }

  // Guarda el archivo seleccionado en el estado
  function handlePhotoChange (event) {
    const file = event.target.files?.[0] ?? null
    setArchivoImagen(file)
  }

  // Arma el FormData y envia los datos para crear la cuenta con el rol seleccionado
  function handleSubmit (event) {
    event.preventDefault()
    setError('')

    const formData = new FormData()
    formData.append('nombre', nombre.trim())
    formData.append('apellido', apellido.trim())
    formData.append('dni', dni.trim())
    formData.append('email', email.trim())
    formData.append('fecha_nacimiento', fechaNacimiento)
    formData.append('password', password.trim())
    formData.append('rol_id', rolId)
    if (archivoImagen) formData.append('imagen', archivoImagen)

    registrarUsuario(formData)
      .then(() => {
        setLocation('/iniciar-sesion')
      })
      .catch((err) => {
        setError(err.message)
      })
  }

  return (
    <div className="register-page">
      <img className="register-logo" src="/Login/logo-kekeya.png" alt="KeKe YA!" />

      <div className="register-content">
        <div className="register-card">
          <h1 id="register-title">Miembros comerciales</h1>

          <form className="register-form" onSubmit={handleSubmit}>
            {/* Switch para elegir entre Vendedor (3) y Empleado (2) */}
            <div className="member-type-box">
              <span className="member-type-label">Seleccionar tipo de miembro:</span>
              <div className="member-type-switch">
                <button
                  type="button"
                  className={`member-type-option ${rolId === 3 ? 'active' : ''}`}
                  onClick={() => setRolId(3)}
                >
                  Vendedor
                </button>
                <button
                  type="button"
                  className={`member-type-option ${rolId === 2 ? 'active' : ''}`}
                  onClick={() => setRolId(2)}
                >
                  Empleado
                </button>
              </div>
            </div>

            {/* Selector de foto de perfil con vista previa */}
            <div className="register-photo">
              <span className="register-avatar">
                {previewUrl && <img src={previewUrl} alt="" />}
              </span>
              <span>Adjuntar imagen</span>
              <input
                className="register-photo-input"
                id="register-photo"
                name="imagen"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
            </div>

            {/* Campos de datos personales */}
            <div className="register-fields">
              <div className="register-field">
                <span className="register-label">Nombres</span>
                <input
                  id="register-first-name"
                  name="firstName"
                  type="text"
                  placeholder="Ej: Ezequiel Andres"
                  autoComplete="given-name"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  required
                />
              </div>

              <div className="register-field">
                <span className="register-label">Fecha de nacimiento</span>
                <input
                  id="register-birthdate"
                  name="birthdate"
                  type="date"
                  autoComplete="bday"
                  value={fechaNacimiento}
                  onChange={(event) => setFechaNacimiento(event.target.value)}
                  required
                />
              </div>

              <div className="register-field">
                <span className="register-label">Apellidos</span>
                <input
                  id="register-last-name"
                  name="lastName"
                  type="text"
                  placeholder="Ej: Suarez"
                  autoComplete="family-name"
                  value={apellido}
                  onChange={(event) => setApellido(event.target.value)}
                  required
                />
              </div>

              <div className="register-field">
                <span className="register-label">Contraseña</span>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="************"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              <div className="register-field register-full">
                <span className="register-label">DNI</span>
                <input
                  id="register-dni"
                  name="dni"
                  type="text"
                  placeholder="Ej: 45123456"
                  inputMode="numeric"
                  value={dni}
                  onChange={handleDniChange}
                  required
                />
              </div>

              <div className="register-field register-full">
                <span className="register-label">Correo electrónico</span>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="Ej: ezequielbysuarez@gmail.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </div>

            {/* Muestra el error si falla el registro */}
            {error && <p className="register-error">{error}</p>}

            <button className="register-submit" type="submit">Registrarse</button>
          </form>
        </div>

        <p className="register-login">
          ¿Tienes cuenta? <Link href="/iniciar-sesion">Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}
