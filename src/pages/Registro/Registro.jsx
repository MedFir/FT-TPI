import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'wouter'
import { registrarUsuario } from '../../services/authService'
import './Registro.css'

export default function Registro () {
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [dni, setDni] = useState('')
  const [email, setEmail] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [password, setPassword] = useState('')
  const [photo, setPhoto] = useState({ file: null, previewUrl: '' })
  const [error, setError] = useState('')
  const [, setLocation] = useLocation()
  const photoInputRef = useRef(null)

  useEffect(() => {
    let previewUrl = ''
    if (photo.file) {
      previewUrl = URL.createObjectURL(photo.file)
    }
    // AGENTS.md exige generar la vista previa con URL.createObjectURL dentro de useEffect;
    // el setState funcional con guardia evita renders en cascada.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhoto((prev) =>
      prev.previewUrl === previewUrl ? prev : { ...prev, previewUrl }
    )
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [photo.file])

  function handlePhotoClick () {
    photoInputRef.current?.click()
  }

  function handlePhotoChange (event) {
    const file = event.target.files?.[0] ?? null
    setPhoto({ file, previewUrl: photo.previewUrl })
  }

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
    formData.append('rol_id', 4)
    if (photo.file) formData.append('photo', photo.file)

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
          <h1 id="register-title">Registrarse</h1>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="register-photo" onClick={handlePhotoClick}>
              <span className="register-avatar">
                {photo.previewUrl
                  ? <img src={photo.previewUrl} alt="" />
                  : (
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="7" r="4" />
                      <path d="M3.5 21v-2.2a8.5 8.5 0 0 1 17 0V21Z" />
                    </svg>
                  )}
              </span>
              <span>Adjuntar imagen</span>
              <input
                ref={photoInputRef}
                className="register-photo-input"
                id="register-photo"
                name="photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
            </div>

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
                  onChange={(event) => setDni(event.target.value)}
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

            {error && <p className="register-error">{error}</p>}

            <button className="register-submit" type="submit">Confirmar</button>
          </form>
        </div>

        <p className="register-login">
          ¿Tienes cuenta? <a href="/iniciar-sesion">Inicia sesión</a>
        </p>
      </div>
    </div>
  )
}
