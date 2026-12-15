import { useState } from 'react';
import { crearTarjeta } from '../../../../services/tarjetasService.js';
import './FormMetodoPago.css';

export default function FormMetodoPago({ onCancelar, onGuardar }) {
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [codigoSeguridad, setCodigoSeguridad] = useState('');
  const [nombreTitular, setNombreTitular] = useState('');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [nombreTarjeta, setNombreTarjeta] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const soloNumeros = (valor) => valor.replace(/\D/g, '');
  const soloLetrasEspacios = (valor) => valor.replace(/[^a-zA-ZÁÉÍÓÚáéíóúÑñ\s]/g, '');

  // Elimina caracteres no numéricos y agrega espacio cada 4 dígitos
  const handleNumeroChange = (event) => {
    let valor = soloNumeros(event.target.value);
    valor = valor.replace(/(\d{4})(?=\d)/g, '$1 ');
    setNumeroTarjeta(valor.trim());
  };

  const handleCodigoChange = (event) => {
    setCodigoSeguridad(soloNumeros(event.target.value));
  };

  // Filtra solo letras y espacios, permitiendo acentos y ñ
  const handleTitularChange = (event) => {
    setNombreTitular(soloLetrasEspacios(event.target.value));
  };

  // Formatea automáticamente la fecha como MM/AA
  const handleFechaChange = (event) => {
    let valor = soloNumeros(event.target.value);
    if (valor.length >= 2) {
      valor = valor.substring(0, 2) + '/' + valor.substring(2, 4);
    }
    setFechaVencimiento(valor);
  };

  // Permite cualquier texto incluyendo espacios (alias del método de pago)
  const handleNombreTarjetaChange = (event) => {
    setNombreTarjeta(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const digitosTarjeta = numeroTarjeta.replace(/\s/g, '');
    const [mesStr, anioStr] = fechaVencimiento.trim().split('/');
    const mes_vencimiento = Number(mesStr);
    const anio_vencimiento = 2000 + Number(anioStr);

    if (!Number.isInteger(mes_vencimiento) || mes_vencimiento < 1 || mes_vencimiento > 12) {
      setError('El mes de vencimiento debe estar entre 01 y 12.');
      return;
    }

    const marca = digitosTarjeta.startsWith('4') ? 'Visa' : 'Mastercard';

    setGuardando(true);
    try {
      await crearTarjeta({
        marca,
        alias: nombreTarjeta.trim(),
        titular: nombreTitular.trim(),
        digitos: digitosTarjeta.slice(-4),
        mes_vencimiento,
        anio_vencimiento,
        predeterminada: false,
      });
      onGuardar?.();
      onCancelar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el método de pago.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form
      id="form-metodo-pago"
      className="form-metodo-pago"
      onSubmit={handleSubmit}
    >
      <div className="form-metodo-pago-campos">
        <div className="form-metodo-pago-campo">
          <span className="form-metodo-pago-label">Numero de tarjeta</span>
          <input
            id="form-metodo-pago-numero"
            name="numeroTarjeta"
            type="text"
            inputMode="numeric"
            placeholder="XXXX XXXX XXXX XXXX"
            value={numeroTarjeta}
            onChange={handleNumeroChange}
            required
            maxLength={19}
            pattern="[0-9]{4}([ ]?[0-9]{4}){3}"
            title="Ingresa los 16 dígitos de tu tarjeta"
          />
        </div>

        <div className="form-metodo-pago-campo">
          <span className="form-metodo-pago-label">Codigo de seguridad</span>
          <input
            id="form-metodo-pago-codigo"
            name="codigoSeguridad"
            type="text"
            inputMode="numeric"
            placeholder="ej: 455"
            value={codigoSeguridad}
            onChange={handleCodigoChange}
            required
            maxLength={4}
            pattern="[0-9]{3,4}"
            title="Ingresa los 3 o 4 dígitos del código de seguridad"
          />
        </div>

        <div className="form-metodo-pago-campo">
          <span className="form-metodo-pago-label">Nombre del titular</span>
          <input
            id="form-metodo-pago-titular"
            name="nombreTitular"
            type="text"
            placeholder="ej: Laura Gonzales"
            value={nombreTitular}
            onChange={handleTitularChange}
            required
            minLength={3}
            maxLength={60}
            pattern="[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]+"
            title="Ingresa solo letras y espacios (mínimo 3 caracteres)"
          />
        </div>

        <div className="form-metodo-pago-campo">
          <span className="form-metodo-pago-label">Fecha de vencimiento</span>
          <input
            id="form-metodo-pago-fecha"
            name="fechaVencimiento"
            type="text"
            inputMode="numeric"
            placeholder="ej: 01/25"
            value={fechaVencimiento}
            onChange={handleFechaChange}
            required
            maxLength={5}
            pattern="[0-9]{2}/[0-9]{2}"
            title="Ingresa una fecha válida en formato MM/AA"
          />
        </div>

        <div className="form-metodo-pago-campo">
          <span className="form-metodo-pago-label">Nombre del tarjeta</span>
          <input
            id="form-metodo-pago-nombre"
            name="nombreTarjeta"
            type="text"
            placeholder="ej: Tarjeta de papa"
            value={nombreTarjeta}
            onChange={handleNombreTarjetaChange}
            required
            minLength={3}
            maxLength={40}
            disabled={guardando}
          />
        </div>
      </div>
      {error && <p className="form-metodo-pago-error">{error}</p>}
    </form>
  );
}
