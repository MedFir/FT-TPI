import { useState } from 'react';
import { crearUbicacion, actualizarUbicacion } from '../../../../services/direccionesService.js';
import './FormDireccion.css';

export default function FormDireccion({ direccionInicial = null, onCancelar, onGuardar }) {
  // inicializa los campos con los datos de la direccion si existe
  const [nombreDireccion, setNombreDireccion] = useState(direccionInicial?.nombre_direccion ?? '');
  const [calle, setCalle] = useState(direccionInicial?.calle ?? '');
  const [numero, setNumero] = useState(direccionInicial?.numero ?? '');
  const [piso, setPiso] = useState(direccionInicial?.piso ?? '');
  const [depto, setDepto] = useState(direccionInicial?.depto ?? '');
  const [ciudad, setCiudad] = useState(direccionInicial?.ciudad ?? '');
  const [provincia, setProvincia] = useState(direccionInicial?.provincia ?? '');
  const [referencia, setReferencia] = useState(direccionInicial?.referencia ?? '');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // permite solo numeros en el campo numero
  const soloNumeros = (valor) => valor.replace(/\D/g, '');

  // filtra el input de numero para aceptar solo digitos
  const handleNumeroChange = (event) => {
    setNumero(soloNumeros(event.target.value));
  };

  // crea o actualiza la direccion segun exista un id inicial
  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setEnviando(true);

    const payload = {
      nombre_direccion: nombreDireccion.trim(),
      provincia: provincia.trim(),
      ciudad: ciudad.trim(),
      calle: calle.trim(),
      numero: numero.trim(),
      num_dpto: depto.trim() || null,
      piso: piso.trim() || null,
      referencia: referencia.trim() || null,
    };

    const peticion = direccionInicial?.id
      ? actualizarUbicacion(direccionInicial.id, payload)
      : crearUbicacion(payload);

    peticion
      .then((resp) => {
        if (onGuardar) onGuardar({ ...payload, id: direccionInicial?.id ?? resp?.id ?? null });
        if (onCancelar) onCancelar();
      })
      .catch((err) => {
        setError(err?.response?.data?.error || err.message || 'No se pudo guardar la dirección');
      })
      .finally(() => {
        setEnviando(false);
      });
  };

  return (
    <form
      id={`form-direccion-${direccionInicial?.id ?? 'nueva'}`}
      key={direccionInicial?.id || 'nueva'}
      className="form-direcciones"
      onSubmit={handleSubmit}
    >
      <div className="form-direcciones-campo">
        <span className="form-direcciones-label">Nombre de dirección</span>
        <input
          id="form-direcciones-nombre"
          name="nombre_direccion"
          type="text"
          placeholder="Ej: Trabajo"
          value={nombreDireccion}
          onChange={(event) => setNombreDireccion(event.target.value)}
          required
          minLength={2}
          maxLength={25}
          pattern=".*\S+.*"
        />
      </div>

      <div className="form-direcciones-campo form-direcciones-opcional">
        <span className="form-direcciones-label">Referencia (opcional)</span>
        <input
          id="form-direcciones-referencia"
          name="referencia"
          type="text"
          placeholder="Ej: Frente a la plaza"
          value={referencia}
          onChange={(event) => setReferencia(event.target.value)}
          maxLength={100}
        />
      </div>

      <div className="form-direcciones-campo">
        <span className="form-direcciones-label">Calle</span>
        <input
          id="form-direcciones-calle"
          name="calle"
          type="text"
          placeholder="Ej: San Martin"
          value={calle}
          onChange={(event) => setCalle(event.target.value)}
          required
          minLength={3}
          maxLength={40}
          pattern=".*\S+.*"
        />
      </div>

      <div className="form-direcciones-campo">
        <span className="form-direcciones-label">Número</span>
        <input
          id="form-direcciones-numero"
          name="numero"
          type="text"
          inputMode="numeric"
          placeholder="Ej: 450"
          value={numero}
          onChange={handleNumeroChange}
          required
          maxLength={10}
          pattern="[0-9]+"
        />
      </div>

      <div className="form-direcciones-campo">
        <span className="form-direcciones-label">Provincia</span>
        <input
          id="form-direcciones-provincia"
          name="provincia"
          type="text"
          placeholder="Ej: Tierra del Fuego"
          value={provincia}
          onChange={(event) => setProvincia(event.target.value)}
          required
          minLength={3}
          maxLength={30}
          pattern="[A-Za-zÁÉÍÓÚáéíóúÜüÑñ\s]+"
        />
      </div>

      <div className="form-direcciones-campo">
        <span className="form-direcciones-label">Ciudad</span>
        <input
          id="form-direcciones-ciudad"
          name="ciudad"
          type="text"
          placeholder="Ej: Ushuaia"
          value={ciudad}
          onChange={(event) => setCiudad(event.target.value)}
          required
          minLength={3}
          maxLength={30}
          pattern="[A-Za-zÁÉÍÓÚáéíóúÜüÑñ\s]+"
        />
      </div>

      <div className="form-direcciones-campo form-direcciones-opcional">
        <span className="form-direcciones-label">Piso (opcional)</span>
        <input
          id="form-direcciones-piso"
          name="piso"
          type="text"
          placeholder="Ej: 2"
          value={piso}
          onChange={(event) => setPiso(event.target.value)}
          maxLength={10}
        />
      </div>

      <div className="form-direcciones-campo form-direcciones-opcional">
        <span className="form-direcciones-label">Depto (opcional)</span>
        <input
          id="form-direcciones-depto"
          name="depto"
          type="text"
          placeholder="Ej: A"
          value={depto}
          onChange={(event) => setDepto(event.target.value)}
          maxLength={10}
        />
      </div>

      {/* muestra el error si falla el guardado en la api */}
      {error && (
        <div className="form-direcciones-campo">
          <span>{error}</span>
        </div>
      )}

      {/* indica que se esta enviando la peticion */}
      {enviando && (
        <div className="form-direcciones-campo">
          <span>Guardando...</span>
        </div>
      )}
    </form>
  );
}