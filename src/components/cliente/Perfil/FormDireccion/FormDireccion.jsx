import { useState } from 'react';
import './FormDireccion.css';

export default function FormDireccion({ direccionInicial = null }) {
  const [nombreDireccion, setNombreDireccion] = useState(direccionInicial?.nombre_direccion ?? '');
  const [calle, setCalle] = useState(direccionInicial?.calle ?? '');
  const [numero, setNumero] = useState(direccionInicial?.numero ?? '');
  const [piso, setPiso] = useState(direccionInicial?.piso ?? '');
  const [depto, setDepto] = useState(direccionInicial?.depto ?? '');
  const [barrio, setBarrio] = useState(direccionInicial?.barrio ?? '');
  const [ciudad, setCiudad] = useState(direccionInicial?.ciudad ?? '');
  const [provincia, setProvincia] = useState(direccionInicial?.provincia ?? '');
  const [referencia, setReferencia] = useState(direccionInicial?.referencia ?? '');

  const handleSubmit = (event) => {
    event.preventDefault();

    const datos = {
      nombre_direccion: nombreDireccion.trim(),
      calle: calle.trim(),
      numero: numero.trim(),
      piso: piso.trim(),
      depto: depto.trim(),
      barrio: barrio.trim(),
      ciudad: ciudad.trim(),
      provincia: provincia.trim(),
      referencia: referencia.trim(),
    };

    console.log(datos);
  };

  return (
    <form
      id="form-nueva-direccion"
      key={direccionInicial?.id || 'nueva'}
      className="form-direcciones"
      onSubmit={handleSubmit}
    >
      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-nombre">Nombre de dirección</label>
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
          title="Ingresa un nombre para identificar esta dirección"
        />
      </div>

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-calle">Calle</label>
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
          title="Ingresa una calle válida (mínimo 3 caracteres)"
        />
      </div>

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-numero">Número</label>
        <input
          id="form-direcciones-numero"
          name="numero"
          type="text"
          placeholder="Ej: 450"
          value={numero}
          onChange={(event) => setNumero(event.target.value)}
          required
          maxLength={10}
          pattern="[0-9A-Za-z\-\/]+"
          title="Ingresa un número o altura válida (ej: 450, 12B o S/N)"
        />
      </div>

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-piso">Piso (opcional)</label>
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

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-depto">Depto (opcional)</label>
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

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-barrio">Barrio (opcional)</label>
        <input
          id="form-direcciones-barrio"
          name="barrio"
          type="text"
          placeholder="Ej: Microcentro"
          value={barrio}
          onChange={(event) => setBarrio(event.target.value)}
          maxLength={35}
        />
      </div>

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-ciudad">Ciudad</label>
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
          pattern="[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+"
          title="Ingresa una ciudad válida (solo letras)"
        />
      </div>

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-provincia">Provincia</label>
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
          pattern="[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+"
          title="Ingresa una provincia válida (solo letras)"
        />
      </div>

      <div className="form-direcciones-campo">
        <label htmlFor="form-direcciones-referencia">Referencia (opcional)</label>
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
    </form>
  );
}