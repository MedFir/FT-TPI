import { useEffect, useState } from 'react'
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
  const [imagen, setImagen] = useState(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [rolId, setRolId] = useState('2')
  const [esMiembroComercial, setEsMiembroComercial] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [, setLocation] = useLocation()

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  function handlePhotoChange (event) {
    const file = event.target.files?.[0]
    if (file) {
      setImagen(file)
      setPhotoUrl(URL.createObjectURL(file))
    }
  }

  async function handleSubmit (event) {
    event.preventDefault()
    if (isSubmitting) return
    setError('')
    setIsSubmitting(true)

    try {
      await registrarUsuario({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        dni: dni.trim(),
        email: email.trim(),
        fecha_nacimiento: fechaNacimiento.trim(),
        password: password.trim(),
        rol_id: esMiembroComercial ? Number(rolId) : 4,
        imagen
      })
      setLocation('/iniciar-sesion')
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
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
          <h1 id="register-title">
            {esMiembroComercial ? 'Miembros comerciales' : 'Registrarse'}
          </h1>

          <form className="register-form" onSubmit={handleSubmit}>
            {esMiembroComercial && (
              <div className="register-role-select">
                <span className="register-role-prompt" id="register-role-prompt">
                  Seleccionar tipo de miembro:
                </span>
                <fieldset className="register-role-options" aria-labelledby="register-role-prompt">
                  <legend className="register-role-legend">Tipo de miembro</legend>
                  <label className={rolId === '2' ? 'register-role-option register-role-option-vendor is-selected' : 'register-role-option register-role-option-vendor'}>
                    <input
                      type="radio"
                      name="rol_id"
                      value="2"
                      checked={rolId === '2'}
                      onChange={(event) => setRolId(event.target.value)}
                    />
                    <span>Vendedor</span>
                  </label>
                  <label className={rolId === '3' ? 'register-role-option register-role-option-employee is-selected' : 'register-role-option register-role-option-employee'}>
                    <input
                      type="radio"
                      name="rol_id"
                      value="3"
                      checked={rolId === '3'}
                      onChange={(event) => setRolId(event.target.value)}
                    />
                    <span>Empleado</span>
                  </label>
                </fieldset>
              </div>
            )}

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
                name="imagen"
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
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-birthdate">Fecha de nacimiento</label>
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
                <label htmlFor="register-last-name">Apellidos</label>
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
                <label htmlFor="register-password">Contraseña</label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="************"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={5}
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-dni">DNI</label>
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

              <div className="register-field register-email-field">
                <label htmlFor="register-email">Correo electrónico</label>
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

            {error && <p className="register-error" role="alert">{error}</p>}

            <button className="register-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Enviando...'
                : esMiembroComercial
                  ? 'Enviar solicitud'
                  : 'Confirmar'}
            </button>
          </form>
        </div>

        <button
          className="register-commercial-link"
          type="button"
          aria-expanded={esMiembroComercial}
          onClick={() => setEsMiembroComercial((value) => !value)}
        >
          {esMiembroComercial ? 'Volver al registro' : '¿Quieres trabajar para nosotros?'}
        </button>

        <p className="register-login">
          ¿Tienes cuenta? <a href="/iniciar-sesion">Inicia sesión</a>
        </p>
      </section>
    </main>
  )
}
