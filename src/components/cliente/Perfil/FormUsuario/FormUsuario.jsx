import { useState } from 'react';
import { actualizarUsuario } from '../../../../services/usuarioService.js';
import './FormUsuario.css';

export default function FormUsuario({ usuarioInicial = null, onCancelar, onGuardado }) {
  const [previewImagen, setPreviewImagen] = useState(
    usuarioInicial?.imagen_url || '/clientes/general/usuarioAvatar.png'
  );
  const [error, setError] = useState('');

  const handleImagenChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setPreviewImagen(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const formData = new FormData(event.target);

    const nombre = formData.get('nombre').trim();
    const apellido = formData.get('apellido').trim();
    const fecha_nacimiento = formData.get('fecha_nacimiento').trim();

    const datos = {
      nombre,
      apellido,
      fecha_nacimiento,
    };

    actualizarUsuario(datos)
      .then(() => {
        if (onGuardado) onGuardado();
      })
      .catch((err) => {
        setError(err.message);
      });
  };

  return (
    <form
      id="form-editar-usuario"
      key={usuarioInicial?.id || 'usuario'}
      className="form-usuario"
      onSubmit={handleSubmit}
    >
      <div className="form-usuario-cabecera">
        <label className="form-usuario-avatar-label" htmlFor="form-usuario-imagen">
          <div className="form-usuario-avatar">
            <img src={previewImagen} alt="" />
          </div>
          <span className="form-usuario-lapiz" aria-hidden="true">✎</span>
          <input
            id="form-usuario-imagen"
            name="imagen"
            type="file"
            accept="image/*"
            onChange={handleImagenChange}
          />
        </label>
        <h2>{usuarioInicial?.nombre} {usuarioInicial?.apellido}</h2>
      </div>

      <div className="form-usuario-campos">
        <div className="form-usuario-campo">
          <label htmlFor="form-usuario-nombre">Nombres</label>
          <input
            id="form-usuario-nombre"
            name="nombre"
            type="text"
            placeholder="Ej: Ezequiel Andres"
            defaultValue={usuarioInicial?.nombre ?? ''}
            required
            minLength={2}
            maxLength={40}
            pattern=".*\S+.*"
            title="Ingresa tu nombre (mínimo 2 caracteres)"
          />
        </div>

        <div className="form-usuario-campo">
          <label htmlFor="form-usuario-fecha">Fecha de nacimiento</label>
          <input
            id="form-usuario-fecha"
            name="fecha_nacimiento"
            type="date"
            defaultValue={
              usuarioInicial?.fecha_nacimiento
                ? usuarioInicial.fecha_nacimiento.slice(0, 10)
                : ''
            }
            required
          />
        </div>

        <div className="form-usuario-campo">
          <label htmlFor="form-usuario-apellido">Apellidos</label>
          <input
            id="form-usuario-apellido"
            name="apellido"
            type="text"
            placeholder="Ej: Suarez"
            defaultValue={usuarioInicial?.apellido ?? ''}
            required
            minLength={2}
            maxLength={40}
            pattern=".*\S+.*"
            title="Ingresa tu apellido (mínimo 2 caracteres)"
          />
        </div>

        <div className="form-usuario-campo">
          <label htmlFor="form-usuario-dni">DNI</label>
          <input
            id="form-usuario-dni"
            type="text"
            defaultValue={usuarioInicial?.dni ?? ''}
            readOnly
          />
        </div>

        <div className="form-usuario-campo">
          <label htmlFor="form-usuario-email">Correo electronico</label>
          <input
            id="form-usuario-email"
            type="email"
            placeholder="Ej: correo@example.com"
            defaultValue={usuarioInicial?.email ?? ''}
            readOnly
          />
        </div>
      </div>

      {error && <p className="form-usuario-error">{error}</p>}

      <div className="form-usuario-acciones">
        <button
          type="button"
          className="form-usuario-btn-cancelar"
          onClick={onCancelar}
        >
          Cancelar y volver
        </button>
        <button
          type="submit"
          className="form-usuario-btn-confirmar"
        >
          Confirmar
        </button>
      </div>
    </form>
  );
}