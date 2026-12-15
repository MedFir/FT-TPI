import { useState } from 'react'
import { useLocation } from 'wouter'
import { loginUsuario } from '../../services/authService'
import './IniciarSesion.css'

export default function IniciarSesion () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [, setLocation] = useLocation()

  function handleSubmit (event) {
    event.preventDefault()
    setError('')

    loginUsuario(email.trim(), password.trim())
      .then(() => {
        setLocation('/')
      })
      .catch((err) => {
        setError(err.message)
      })
  }

  return (
    <div className="login-page">
      <img className="login-logo" src="/general/logo-kekeya.png" alt="KeKe YA!" />

      <div className="login-content">
        <div className="login-card">
          <h1 id="login-title">Iniciar sesión</h1>

          <form className="login-form" onSubmit={handleSubmit}>
            <span className="login-label">Correo electrónico</span>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="Ej: ezequielbysuarez@gmail.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <span className="login-label">Contraseña</span>
            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="************"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            {error && <p className="login-error">{error}</p>}

            <button className="login-submit" type="submit">Confirmar</button>
            <button className="login-google" type="button">
              <img src="/Login/google-auth.png" alt="" />
            </button>
          </form>
        </div>

        <p className="login-register">
          ¿No tienes cuenta? <a href="/registro">Regístrate</a>
        </p>
      </div>
    </div>
  )
}
