import { useEffect, useState } from 'react';
import { actualizarUsuario } from '../../../../services/usuarioService.js';
import './FormUsuario.css';

export default function FormUsuario({ usuarioInicial = null, onCancelar, onGuardado }) {
  // inicializa los campos editables con los datos actuales del usuario
  const [nombre, setNombre] = useState(usuarioInicial?.nombre ?? '');
  const [apellido, setApellido] = useState(usuarioInicial?.apellido ?? '');
  const [fechaNacimiento, setFechaNacimiento] = useState(
    usuarioInicial?.fecha_nacimiento ? usuarioInicial.fecha_nacimiento.slice(0, 10) : ''
  );
  const [archivoImagen, setArchivoImagen] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    usuarioInicial?.imagen_url || '/general/usuarioAvatar.png'
  );
  const [error, setError] = useState('');

  // genera y limpia la url temporal cuando se selecciona una imagen nueva
  useEffect(() => {
    if (!archivoImagen) {
      setPreviewUrl(usuarioInicial?.imagen_url || '/general/usuarioAvatar.png');
      return;
    }

    const urlTemporal = URL.createObjectURL(archivoImagen);
    setPreviewUrl(urlTemporal);

    return () => {
      URL.revokeObjectURL(urlTemporal);
    };
  }, [archivoImagen, usuarioInicial?.imagen_url]);

  // guarda el archivo de imagen elegido en el estado
  const handleImagenChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setArchivoImagen(file);
  };

  // envia solo nombre, apellido, fecha de nacimiento e imagen al backend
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
    if (archivoImagen) formData.append('imagen', archivoImagen);

    actualizarUsuario(formData)
      .then((resp) => {
        // actualiza los datos del usuario guardados en localStorage
        const usuarioGuardado = JSON.parse(localStorage.getItem('usuario') || '{}');
        const nuevaImagen = resp?.imagen_url || resp?.data?.imagen_url;
        const usuarioNuevo = {
          ...usuarioGuardado,
          ...datos,
          ...(nuevaImagen ? { imagen_url: nuevaImagen } : {}),
        };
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
      {/* cabecera con la foto de perfil editable y el nombre completo */}
      <div className="form-usuario-cabecera">
        <div className="form-usuario-avatar-label">
          <div className="form-usuario-avatar">
            {previewUrl && <img src={previewUrl} alt="" />}
          </div>
          <span className="form-usuario-lapiz">
            <img src="/iconos/editar.png" alt="Editar" className="form-usuario-lapiz-img" />
          </span>
          <input
            className="form-usuario-imagen-input"
            id="form-usuario-imagen"
            name="imagen"
            type="file"
            accept="image/*"
            onChange={handleImagenChange}
          />
        </div>
        <h2>{usuarioInicial?.nombre} {usuarioInicial?.apellido}</h2>
      </div>

      {/* campos del formulario */}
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

        {/* campos informativos de solo lectura */}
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

      {/* muestra el mensaje de error si falla la actualizacion */}
      {error && <p className="form-usuario-error">{error}</p>}

      {/* botones para cancelar o guardar cambios */}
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