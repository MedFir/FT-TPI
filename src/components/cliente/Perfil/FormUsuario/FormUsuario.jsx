import { useEffect, useRef, useState } from 'react';
import { actualizarUsuario } from '../../../../services/usuarioService.js';
import './FormUsuario.css';

export default function FormUsuario({ usuarioInicial = null, onCancelar, onGuardado }) {
  const [nombre, setNombre] = useState(usuarioInicial?.nombre ?? '');
  const [apellido, setApellido] = useState(usuarioInicial?.apellido ?? '');
  const [fechaNacimiento, setFechaNacimiento] = useState(
    usuarioInicial?.fecha_nacimiento ? usuarioInicial.fecha_nacimiento.slice(0, 10) : ''
  );
  const [imagen, setImagen] = useState({
    file: null,
    previewUrl: usuarioInicial?.imagen_url || '/clientes/general/usuarioAvatar.png',
  });
  const [error, setError] = useState('');
  const imagenInputRef = useRef(null);

  useEffect(() => {
    let url = '';
    if (imagen.file) {
      url = URL.createObjectURL(imagen.file);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setImagen((prev) => ({ ...prev, previewUrl: url }));
    }
    return () => {
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    };
  }, [imagen.file]);

  const handleImagenClick = () => {
    imagenInputRef.current?.click();
  };

  const handleImagenChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setImagen({ file, previewUrl: imagen.previewUrl });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const datos = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fecha_nacimiento: fechaNacimiento.trim(),
    };

    const formData = new FormData();
    formData.append('nombre', datos.nombre);
    formData.append('apellido', datos.apellido);
    formData.append('fecha_nacimiento', datos.fecha_nacimiento);
    if (imagen.file) formData.append('imagen', imagen.file);

    actualizarUsuario(formData)
      .then(() => {
        const usuarioGuardado = JSON.parse(
          localStorage.getItem('usuario') || '{}'
        );
        const usuarioNuevo = { ...usuarioGuardado, ...datos };
        localStorage.setItem('usuario', JSON.stringify(usuarioNuevo));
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
        <div className="form-usuario-avatar-label" onClick={handleImagenClick}>
          <div className="form-usuario-avatar">
            {imagen.previewUrl && <img src={imagen.previewUrl} alt="" />}
          </div>
          <span className="form-usuario-lapiz">✎</span>
          <input
            ref={imagenInputRef}
            id="form-usuario-imagen"
            name="imagen"
            type="file"
            accept="image/*"
            onChange={handleImagenChange}
          />
        </div>
        <h2>{usuarioInicial?.nombre} {usuarioInicial?.apellido}</h2>
      </div>

      <div className="form-usuario-campos">
        <div className="form-usuario-campo">
          <span className="form-usuario-label">Nombres</span>
          <input
            id="form-usuario-nombre"
            name="nombre"
            type="text"
            placeholder="Ej: Ezequiel Andres"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            required
            minLength={2}
            maxLength={40}
            pattern=".*\S+.*"
            title="Ingresa tu nombre (mínimo 2 caracteres)"
          />
        </div>

        <div className="form-usuario-campo">
          <span className="form-usuario-label">Fecha de nacimiento</span>
          <input
            id="form-usuario-fecha"
            name="fecha_nacimiento"
            type="date"
            value={fechaNacimiento}
            onChange={(event) => setFechaNacimiento(event.target.value)}
            required
          />
        </div>

        <div className="form-usuario-campo">
          <span className="form-usuario-label">Apellidos</span>
          <input
            id="form-usuario-apellido"
            name="apellido"
            type="text"
            placeholder="Ej: Suarez"
            value={apellido}
            onChange={(event) => setApellido(event.target.value)}
            required
            minLength={2}
            maxLength={40}
            pattern=".*\S+.*"
            title="Ingresa tu apellido (mínimo 2 caracteres)"
          />
        </div>

        <div className="form-usuario-campo">
          <span className="form-usuario-label">DNI</span>
          <input
            id="form-usuario-dni"
            type="text"
            value={usuarioInicial?.dni ?? ''}
            readOnly
          />
        </div>

        <div className="form-usuario-campo">
          <span className="form-usuario-label">Correo electronico</span>
          <input
            id="form-usuario-email"
            type="email"
            placeholder="Ej: correo@example.com"
            value={usuarioInicial?.email ?? ''}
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