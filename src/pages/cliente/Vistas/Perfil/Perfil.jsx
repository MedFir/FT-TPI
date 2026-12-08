import './Perfil.css'
import obtenerUsuario from '../../../../services/usuarioService.js'
import { cerrarSesion } from '../../../../services/authService.js'
import tarjetas from '../../../../services/tarjetasService.js'
import direcciones from '../../../../services/direccionesService.js'
import MetodoPago from '../../../../components/cliente/Perfil/MetodoPago/MetodoPago.jsx'
import Direccion from '../../../../components/cliente/Perfil/Direccion/Direccion.jsx'
import FormDireccion from '../../../../components/cliente/Perfil/FormDireccion/FormDireccion.jsx'
import FormUsuario from '../../../../components/cliente/Perfil/FormUsuario/FormUsuario.jsx'
import FormMetodoPago from '../../../../components/cliente/Perfil/FormMetodoPago/FormMetodoPago.jsx'
import { useState } from 'react'

export default function Perfil() {
    const direccionSeleccionada = direcciones.find((direccion) => direccion.seleccionada) ?? direcciones[0]
    const otrasDirecciones = direcciones.filter((direccion) => direccion !== direccionSeleccionada)
    const [formDireccion, setFormDireccion] = useState(false)
    const [formMetodoPago, setFormMetodoPago] = useState(false)
    const [editandoUsuario, setEditandoUsuario] = useState(false)
    const [usuario, setUsuario] = useState(() => obtenerUsuario()) // MODIFICADO: guardado en estado para refrescar la vista al editar
    const [mensajeExito, setMensajeExito] = useState('') // AGREGADO: mensaje de confirmación al guardar cambios

    function handleCerrarSesion(event) {
        event.stopPropagation()
        cerrarSesion()
        window.location.href = '/iniciar-sesion'
    }

    // recarga los datos del usuario desde localStorage, cierra el formulario y muestra confirmación
    function handleUsuarioGuardado() {
        setUsuario(obtenerUsuario())
        setEditandoUsuario(false)
        setMensajeExito('Datos actualizados correctamente')
        setTimeout(() => setMensajeExito(''), 3000)
    }

    if (!usuario) {
        return (
            <div className="Perfil">
                <div className="PerfilNoLogueado">
                    <div className="PerfilNoLogueadoIcono">
                        <img src="/clientes/general/usuarioAvatar.png" alt="" />
                    </div>
                    <h2>No has iniciado sesión</h2>
                    <p>Inicia sesión o crea una nueva cuenta para ver tu perfil, direcciones y métodos de pago.</p>
                    <div className="PerfilNoLogueadoAcciones">
                        <a className="PerfilBtnPrimario" href="/iniciar-sesion">Iniciar sesión</a>
                        <a className="PerfilBtnSecundario" href="/registro">Crear una nueva cuenta</a>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="Perfil">

            {/* muestra el aviso de éxito al editar datos del usuario */}
            {mensajeExito && (
                <p className="PerfilMensajeExito">{mensajeExito}</p>
            )}

            {/* Datos de usuario */}
            {editandoUsuario ? (
                <FormUsuario
                    usuarioInicial={usuario}
                    onCancelar={() => setEditandoUsuario(false)}
                    onGuardado={handleUsuarioGuardado} //actualiza el estado de usuario y regresa a la vista de perfil
                />
            ) : (
                <div
                    className="PerfilUsuario"
                    onClick={() => {
                        setMensajeExito('') //limpia el aviso si vuelve a abrir la edición
                        setEditandoUsuario(true)
                    }}
                >
                    <div className="PerfilUsuarioAvatar">
                        {usuario.imagen_url ? (
                            <img src={usuario.imagen_url} alt="" />
                        ) : (
                            <img src="/clientes/general/usuarioAvatar.png" alt="" />
                        )}
                    </div>
                    <h1>{usuario.nombre} {usuario.apellido}</h1>

                    <button
                        className="PerfilCerrarSesion"
                        type="button"
                        onClick={handleCerrarSesion}
                    >
                        <img src="/Login/logout.png" alt="" />
                    </button>
                </div>
            )}

            {/* Metodos de pago */}
            <div className="PerfilMetodosPago">
                <header className="PerfilSeccionTitulo">
                    <h2>Metodos de pago</h2>
                    {formMetodoPago ? (
                        <div className='PerfilFormMetodoPagoBotones'>
                            <button
                                onClick={() => setFormMetodoPago(false)}
                                type="button"
                            >
                                <img src="/perfil/cancel.png" alt="cerrar formulario" />
                            </button>
                            <button
                                form="form-metodo-pago"
                                type="submit"
                            >
                                <img src="/perfil/submit.png" alt="enviar formulario" />
                            </button>
                        </div>
                    ) : (
                        <button className="PerfilCrearMetodoPago" type="button" onClick={() => setFormMetodoPago(true)}>
                            <img src="/perfil/create.png" alt="" />
                        </button>
                    )}
                </header>
                {formMetodoPago && (
                    <div className='PerfilSeccionForm'>
                        <FormMetodoPago onCancelar={() => setFormMetodoPago(false)} />
                    </div>
                )}
                {tarjetas.length > 0 ? (
                    <div className="PerfilMetodosPagoLista">
                        {tarjetas.map((tarjeta) => (
                            <MetodoPago key={tarjeta.id} tarjeta={tarjeta} />
                        ))}
                    </div>
                ) : (
                    <p className="PerfilMetodosPagoVacios">No tenes metodos de pago cargados</p>
                )}
            </div>

            {/* Direcciones */}
            <div className="PerfilDirecciones">
                <header className="PerfilDireccionSeccionTitulo">
                    <div className="PerfilSeccionTitulo">
                        <h2>Direccion seleccionada</h2>

                        {formDireccion ? (
                            <div className='PerfilFormDireccionBotones'>

                                <button onClick={() => setFormDireccion(!formDireccion)} type="button">
                                    <img src="/perfil/cancel.png" alt="cerrar formulario" />
                                </button>

                                <button
                                    form="form-nueva-direccion"
                                    type="submit"
                                >
                                    <img src="/perfil/submit.png" alt="enviar formulario" />
                                </button>

                            </div>
                        ):(
                            <button onClick={() => setFormDireccion(!formDireccion)} type="button">
                                <img src="/perfil/create.png" alt="abrir formulario" />
                            </button>
                        )}
                        
                        
                    </div>
                    <div className='PerfilSeccionForm'>
                        {/* Aqui se ve el formulario de crear direccion */}
                        {formDireccion && (
                            <FormDireccion onCancelar={() => setFormDireccion(false)} />
                        )}
                    </div>
                    
                </header>
                
                {direccionSeleccionada ? (
                    <>
                        <Direccion
                            direccion={direccionSeleccionada}
                            seleccionada
                        />
                        {otrasDirecciones.length > 0 && (
                            <>
                                <h3>Otras direcciones</h3>
                                <div className="PerfilDireccionesLista">
                                    {otrasDirecciones.map((direccion) => (
                                        <Direccion
                                            key={direccion.id}
                                            direccion={direccion}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <p className="PerfilDireccionesVacias">No tenes direcciones cargadas</p>
                )}
            </div>


        </div>
    )
}
