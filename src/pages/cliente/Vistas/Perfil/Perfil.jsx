import './Perfil.css'
import obtenerUsuario from '../../../../services/usuarioService.js'
import { cerrarSesion } from '../../../../services/authService.js'
import tarjetas from '../../../../services/tarjetasService.js'
import { obtenerUbicaciones, guardarUbicacionSeleccionada } from '../../../../services/direccionesService.js'
import MetodoPago from '../../../../components/cliente/Perfil/MetodoPago/MetodoPago.jsx'
import Direccion from '../../../../components/cliente/Perfil/Direccion/Direccion.jsx'
import FormDireccion from '../../../../components/cliente/Perfil/FormDireccion/FormDireccion.jsx'
import FormUsuario from '../../../../components/cliente/Perfil/FormUsuario/FormUsuario.jsx'
import FormMetodoPago from '../../../../components/cliente/Perfil/FormMetodoPago/FormMetodoPago.jsx'
import { useEffect, useState } from 'react'

export default function Perfil() {
    // guarda la lista de direcciones reales del usuario
    const [direcciones, setDirecciones] = useState([])

    // obtiene la direccion seleccionada o la primera de la lista
    const direccionSeleccionada = direcciones.find((direccion) => direccion.seleccionada) ?? direcciones[0]
    // obtiene todas las direcciones excepto la seleccionada
    const otrasDirecciones = direcciones.filter((direccion) => direccion !== direccionSeleccionada)

    // controla si el formulario de direccion, de metodo de pago o de edicion de usuario esta abierto
    const [formDireccion, setFormDireccion] = useState(false)
    const [formMetodoPago, setFormMetodoPago] = useState(false)
    const [editandoUsuario, setEditandoUsuario] = useState(false)

    // guarda el usuario actual para refrescar la vista al editar
    const [usuario, setUsuario] = useState(() => obtenerUsuario())
    // muestra el mensaje de confirmacion al guardar cambios
    const [mensajeExito, setMensajeExito] = useState('')

    // consulta y actualiza el listado de ubicaciones del usuario
    function cargarDirecciones() {
        obtenerUbicaciones()
            .then((data) => {
                setDirecciones(data)
            })
            .catch(() => {
                setDirecciones([])
            })
    }

    // carga las ubicaciones del usuario desde la api al montar el perfil
    useEffect(() => {
        if (!usuario) return
        cargarDirecciones()
    }, [usuario])

    // marca una direccion como seleccionada y guarda su id en localStorage
    function handleSeleccionarDireccion(id) {
        guardarUbicacionSeleccionada(id)
        setDirecciones((prev) =>
            prev.map((direccion) => ({
                ...direccion,
                seleccionada: direccion.id === id,
            }))
        )
    }

    // refresca las direcciones al crear o editar una y muestra confirmacion
    function handleDireccionGuardada() {
        cargarDirecciones()
        setMensajeExito('Dirección guardada correctamente')
        setTimeout(() => setMensajeExito(''), 3000)
    }

    // cierra sesion del usuario y redirige al login
    function handleCerrarSesion(event) {
        event.stopPropagation()
        cerrarSesion()
        window.location.href = '/iniciar-sesion'
    }

    // recarga los datos del usuario, cierra el formulario y muestra confirmacion
    function handleUsuarioGuardado() {
        setUsuario(obtenerUsuario())
        setEditandoUsuario(false)
        setMensajeExito('Datos actualizados correctamente')
        setTimeout(() => setMensajeExito(''), 3000)
    }

    // si el usuario no esta logueado, muestra un mensaje y botones para iniciar sesion o registrarse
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

            {/* muestra el aviso de exito al editar datos o guardar direccion */}
            {mensajeExito && (
                <p className="PerfilMensajeExito">{mensajeExito}</p>
            )}

            {/* seccion de datos del usuario */}
            {editandoUsuario ? (
                <FormUsuario
                    usuarioInicial={usuario}
                    onCancelar={() => setEditandoUsuario(false)}
                    onGuardado={handleUsuarioGuardado}
                />
            ) : (
                <div
                    className="PerfilUsuario"
                    onClick={() => {
                        setMensajeExito('')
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

            {/* seccion de metodos de pago */}
            <div className="PerfilMetodosPago">
                <div className="PerfilSeccionTitulo">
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
                </div>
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

            {/* seccion de direcciones del usuario */}
            <div className="PerfilDirecciones">
                <div className="PerfilDireccionSeccionTitulo">
                    <div className="PerfilSeccionTitulo">
                        <h2>Direccion seleccionada</h2>

                        {formDireccion ? (
                            <div className='PerfilFormDireccionBotones'>
                                <button onClick={() => setFormDireccion(false)} type="button">
                                    <img src="/perfil/cancel.png" alt="cerrar formulario" />
                                </button>

                                <button
                                    form="form-direccion-nueva"
                                    type="submit"
                                >
                                    <img src="/perfil/submit.png" alt="enviar formulario" />
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => setFormDireccion(true)} type="button">
                                <img src="/perfil/create.png" alt="abrir formulario" />
                            </button>
                        )}
                    </div>
                    <div className='PerfilSeccionForm'>
                        {/* renderiza el formulario de crear direccion */}
                        {formDireccion && (
                            <FormDireccion
                                onCancelar={() => setFormDireccion(false)}
                                onGuardar={handleDireccionGuardada}
                            />
                        )}
                    </div>
                </div>

                {/* renderiza la direccion seleccionada y el resto de direcciones */}
                {direccionSeleccionada ? (
                    <div>
                        <Direccion
                            direccion={direccionSeleccionada}
                            seleccionada
                            onGuardado={handleDireccionGuardada}
                        />
                        {otrasDirecciones.length > 0 && (
                            <div>
                                <h3>Otras direcciones</h3>
                                <div className="PerfilDireccionesLista">
                                    {otrasDirecciones.map((direccion) => (
                                        <Direccion
                                            key={direccion.id}
                                            direccion={direccion}
                                            onSeleccionar={handleSeleccionarDireccion}
                                            onGuardado={handleDireccionGuardada}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <p className="PerfilDireccionesVacias">No tenes direcciones cargadas</p>
                )}
            </div>

        </div>
    )
}