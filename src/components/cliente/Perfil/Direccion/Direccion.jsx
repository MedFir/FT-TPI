import { useState } from 'react';
import './Direccion.css';
import FormDireccion from '../FormDireccion/FormDireccion.jsx';

export default function Direccion({ direccion, seleccionada = false, onSeleccionar, onGuardado }) {
    // estado que controla si el formulario de edicion esta abierto
    const [editando, setEditando] = useState(false);

    // guarda los datos de la direccion, cierra el formulario y avisa al padre
    const handleGuardarDireccion = (datos) => {
        setEditando(false);
        if (onGuardado) onGuardado(datos);
    };

    return (
        <div className={seleccionada ? 'PerfilDireccion PerfilDireccionSeleccionada' : 'PerfilDireccion PerfilDireccionNoSeleccionada'}>
            <div className="PerfilDireccionHeader">
                <div className="PerfilDireccionDatos">
                    <p>{direccion.nombre_direccion}</p>
                    <strong>{direccion.calle} {direccion.numero}</strong>
                </div>

                {editando ? (
                    <div className="PerfilDireccionAccionesEdicion">
                        {/* muestra botones cancelar y guardar cuando se edita */}
                        <button
                            onClick={() => setEditando(false)}
                            type="button"
                            className="PerfilDireccionBotonIcono"
                        >
                            <img src="/perfil/cancel.png" alt="cerrar formulario" />
                        </button>
                        <button
                            form={`form-direccion-${direccion.id}`}
                            type="submit"
                            className="PerfilDireccionBotonIcono"
                        >
                            <img src="/perfil/submit.png" alt="enviar formulario" />
                        </button>
                    </div>
                ) : seleccionada ? (
                    <div className="PerfilDireccionAccionesEdicion">
                        {/* muestra boton editar solo si la direccion esta seleccionada */}
                        <span
                            onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                event.nativeEvent.stopImmediatePropagation();
                                setEditando(true);
                            }}
                            style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                        >
                            <button
                                type="button"
                                className="PerfilDireccionBoton PerfilDireccionBotonEditar"
                                style={{ pointerEvents: 'none' }}
                            >
                                Editar
                            </button>
                        </span>
                    </div>
                ) : (
                    <div className="PerfilDireccionAcciones">
                        {/* muestra botones seleccionar y editar si no esta seleccionada */}
                        <button
                            type="button"
                            className="PerfilDireccionBoton PerfilDireccionBotonSeleccionar"
                            onClick={() => onSeleccionar && onSeleccionar(direccion.id)}
                        >
                            Seleccionar
                        </button>
                        <span
                            onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                event.nativeEvent.stopImmediatePropagation();
                                setEditando(true);
                            }}
                            style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                        >
                            <button
                                type="button"
                                className="PerfilDireccionBoton PerfilDireccionBotonEditar"
                                style={{ pointerEvents: 'none' }}
                            >
                                Editar
                            </button>
                        </span>
                    </div>
                )}
            </div>

            {/* renderiza el formulario de direccion debajo de los datos */}
            {editando && (
                <div className="PerfilDireccionFormContainer">
                    <FormDireccion
                        direccionInicial={direccion}
                        onCancelar={() => setEditando(false)}
                        onGuardar={handleGuardarDireccion}
                    />
                </div>
            )}
        </div>
    )
}
