import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { registrarUsuario } from '../../services/authService'
import './Registro.css'

export default function Registro () {
  const [photoUrl, setPhotoUrl] = useState('')
  const [error, setError] = useState('')
  const [, setLocation] = useLocation()

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  function handlePhotoChange (event) {
    const file = event.target.files?.[0]
    if (file) setPhotoUrl(URL.createObjectURL(file))
  }

  function handleSubmit (event) {
    event.preventDefault()
    setError('')

    const formData = new FormData(event.currentTarget)

    const datosUsuario = {
      nombre: formData.get('firstName').trim(),
      apellido: formData.get('lastName').trim(),
      dni: formData.get('dni').trim(),
      email: formData.get('email').trim(),
      fecha_nacimiento: formData.get('birthdate'),
      password: formData.get('password').trim(),
      rol_id: 4
    }

    registrarUsuario(datosUsuario)
      .then(() => {
        setLocation('/iniciar-sesion')
      })
      .catch((err) => {
        setError(err.message)
      })
  }

  return (
    <main className="register-page">
      <img className="register-logo" src="/Login/logo-kekeya.png" alt="KeKe YA!" />

      <section className="register-content" aria-labelledby="register-title">
        <div className="register-card">
          <h1 id="register-title">Registrarse</h1>

          {/* MODIFICADO: se reemplazó (event) => event.preventDefault() por handleSubmit */}
          <form className="register-form" onSubmit={handleSubmit}>
            <label className="register-photo" htmlFor="register-photo">
              <span className="register-avatar">
                {photoUrl
                  ? <img src={photoUrl} alt="" />
                  : (
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <circle cx="12" cy="7" r="4" />
                      <path d="M3.5 21v-2.2a8.5 8.5 0 0 1 17 0V21Z" />
                    </svg>
                  )}
              </span>
              <span>Adjuntar imagen</span>
              <input
                className="register-photo-input"
                id="register-photo"
                name="photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
            </label>

            <div className="register-fields">
              <div className="register-field">
                <label htmlFor="register-first-name">Nombres</label>
                <input
                  id="register-first-name"
                  name="firstName"
                  type="text"
                  placeholder="Ej: Ezequiel Andres"
                  autoComplete="given-name"
                  required // AGREGADO: validación obligatoria
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-birthdate">Fecha de nacimiento</label>
                <input
                  id="register-birthdate"
                  name="birthdate"
                  type="date" // MODIFICADO: cambiado de "text" a "date" para enviar formato YYYY-MM-DD a MySQL
                  autoComplete="bday"
                  required // AGREGADO: validación obligatoria
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-last-name">Apellidos</label>
                <input
                  id="register-last-name"
                  name="lastName"
                  type="text"
                  placeholder="Ej: Suarez"
                  autoComplete="family-name"
                  required // AGREGADO: validación obligatoria
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-password">Contraseña</label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="************"
                  autoComplete="new-password"
                  required // AGREGADO: validación obligatoria
                />
              </div>

              {/* AGREGADO: campo dni requerido por el POST /api/usuarios del backend */}
              <div className="register-field">
                <label htmlFor="register-dni">DNI</label>
                <input
                  id="register-dni"
                  name="dni"
                  type="text"
                  placeholder="Ej: 45123456"
                  inputMode="numeric"
                  required
                />
              </div>

              <div className="register-field register-email-field">
                <label htmlFor="register-email">Correo electrónico</label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="Ej: ezequielbysuarez@gmail.com"
                  autoComplete="email"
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
      </section>
    </main>
  )
}
