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
    <main className="login-page">
      <img className="login-logo" src="/Login/logo-kekeya.png" alt="KeKe YA!" />

      <section className="login-content" aria-labelledby="login-title">
        <div className="login-card">
          <h1 id="login-title">Iniciar sesión</h1>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="Ej: correo@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="login-password">Contraseña</label>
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
            <button className="login-google" type="button" aria-label="Iniciar sesión con Google">
              <img src="/Login/google-auth.png" alt="" />
            </button>
          </form>
        </div>

        <p className="login-register">
          ¿No tienes cuenta? <a href="/registro">Regístrate</a>
        </p>
      </section>
    </main>
  )
}
