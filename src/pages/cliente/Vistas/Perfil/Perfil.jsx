import './Perfil.css'
import obtenerUsuario from '../../../../services/usuarioService.js'
import { cerrarSesion } from '../../../../services/authService.js'
import { obtenerTarjetas, eliminarTarjeta } from '../../../../services/tarjetasService.js'
import { obtenerUbicaciones, guardarUbicacionSeleccionada, eliminarUbicacion } from '../../../../services/direccionesService.js'
import MetodoPago from '../../../../components/cliente/Perfil/MetodoPago/MetodoPago.jsx'
import Direccion from '../../../../components/cliente/Perfil/Direccion/Direccion.jsx'
import FormDireccion from '../../../../components/cliente/Perfil/FormDireccion/FormDireccion.jsx'
import FormUsuario from '../../../../components/cliente/Perfil/FormUsuario/FormUsuario.jsx'
import FormMetodoPago from '../../../../components/cliente/Perfil/FormMetodoPago/FormMetodoPago.jsx'
import { useEffect, useState } from 'react'

export default function Perfil() {
    // guarda la lista de direcciones reales del usuario
    const [direcciones, setDirecciones] = useState([])
    const [cargandoDirecciones, setCargandoDirecciones] = useState(true)
    // guarda la lista de tarjetas reales del usuario
    const [tarjetas, setTarjetas] = useState([])
    const [cargandoTarjetas, setCargandoTarjetas] = useState(true)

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
    // controla el modal de confirmacion antes de eliminar una direccion o tarjeta
    const [confirmacionEliminar, setConfirmacionEliminar] = useState(null)

    // consulta y actualiza el listado de ubicaciones del usuario
    function cargarDirecciones() {
        setCargandoDirecciones(true)
        obtenerUbicaciones()
            .then((data) => {
                setDirecciones(data)
            })
            .catch(() => {
                setDirecciones([])
            })
            .finally(() => {
                setCargandoDirecciones(false)
            })
    }
    // consulta y actualiza el listado de tarjetas del usuario
    function cargarTarjetas() {
        setCargandoTarjetas(true)
        obtenerTarjetas()
            .then((data) => {
                setTarjetas(data)
            })
            .catch(() => {
                setTarjetas([])
            })
            .finally(() => {
                setCargandoTarjetas(false)
            })
    }

    // carga las ubicaciones y tarjetas del usuario desde la api al montar el perfil
    useEffect(() => {
        if (!usuario) return
        cargarDirecciones()
        cargarTarjetas()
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
    // refresca las tarjetas al crear una y muestra confirmacion
    function handleTarjetaGuardada() {
        cargarTarjetas()
        setMensajeExito('Método de pago guardado correctamente')
        setTimeout(() => setMensajeExito(''), 3000)
    }
    // refresca los datos del usuario, cierra el formulario y muestra confirmacion
    function handleUsuarioGuardado() {
        setUsuario(obtenerUsuario())
        setEditandoUsuario(false)
        setMensajeExito('Datos actualizados correctamente')
        setTimeout(() => setMensajeExito(''), 3000)
    }

    // abre el modal de confirmacion para eliminar una tarjeta
    function handleSolicitarEliminarTarjeta(tarjeta) {
        setConfirmacionEliminar({
            tipo: 'tarjeta',
            id: tarjeta.id,
            titulo: `${tarjeta.alias} (**** ${tarjeta.ultimos_digitos})`,
        })
    }
    // abre el modal de confirmacion para eliminar una direccion
    function handleSolicitarEliminarDireccion(direccion) {
        setConfirmacionEliminar({
            tipo: 'direccion',
            id: direccion.id,
            titulo: `${direccion.nombre_direccion} (${direccion.calle} ${direccion.numero})`,
        })
    }
    // ejecuta la eliminacion confirmada en el modal
    function handleConfirmarEliminar() {
        if (!confirmacionEliminar) return
        const { tipo, id } = confirmacionEliminar

        if (tipo === 'tarjeta') {
            eliminarTarjeta(id)
                .then(() => {
                    cargarTarjetas()
                    setMensajeExito('Método de pago eliminado correctamente')
                    setTimeout(() => setMensajeExito(''), 3000)
                })
                .catch(() => {})
                .finally(() => setConfirmacionEliminar(null))
            return
        }

        eliminarUbicacion(id)
            .then(() => {
                cargarDirecciones()
                setMensajeExito('Dirección eliminada correctamente')
                setTimeout(() => setMensajeExito(''), 3000)
            })
            .catch(() => {})
            .finally(() => setConfirmacionEliminar(null))
    }

    // cerrar sesion y redirigir a la pagina de login
    function handleCerrarSesion(event) {
        event.stopPropagation()
        cerrarSesion()
        window.location.href = '/iniciar-sesion'
    }



    // si el usuario no esta logueado, muestra un mensaje y botones para iniciar sesion o registrarse
    if (!usuario) {
        return (
            <div className="Perfil">
                <div className="PerfilNoLogueado">
                    <div className="PerfilNoLogueadoIcono">
                        <img src="/general/usuarioAvatar.png" alt="" />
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
                            <img src="/general/usuarioAvatar.png" alt="" />
                        )}
                    </div>
                    <h1>{usuario.nombre} {usuario.apellido}</h1>

                    <button
                        className="PerfilCerrarSesion"
                        type="button"
                        onClick={handleCerrarSesion}
                    >
                        <img src="/general/logout.png" alt="" />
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
                        <FormMetodoPago
                            onCancelar={() => setFormMetodoPago(false)}
                            onGuardar={handleTarjetaGuardada}
                        />
                    </div>
                )}
                {cargandoTarjetas ? (
                    <p className="PerfilMetodosPagoVacios">Cargando métodos de pago...</p>
                ) : tarjetas.length > 0 ? (
                    <div className="PerfilMetodosPagoLista">
                        {tarjetas.map((tarjeta) => (
                            <MetodoPago
                                key={tarjeta.id}
                                tarjeta={tarjeta}
                                onEliminar={() => handleSolicitarEliminarTarjeta(tarjeta)}
                            />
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
                {cargandoDirecciones ? (
                    <p className="PerfilDireccionesVacias">Cargando direcciones...</p>
                ) : direccionSeleccionada ? (
                    <div>
                        <Direccion
                            direccion={direccionSeleccionada}
                            seleccionada
                            onGuardado={handleDireccionGuardada}
                            onEliminar={handleSolicitarEliminarDireccion}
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
                                            onEliminar={handleSolicitarEliminarDireccion}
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


            {/* modal de confirmacion para eliminar una tarjeta o direccion */}
            {confirmacionEliminar && (
                <div className="PerfilModalOverlay" onClick={() => setConfirmacionEliminar(null)}>
                    <div className="PerfilModal" onClick={(event) => event.stopPropagation()}>
                        <h3>Confirmar eliminación</h3>
                        <p>
                            ¿Seguro que quieres eliminar {confirmacionEliminar.tipo === 'tarjeta' ? 'el método de pago' : 'la dirección'}{' '}
                            <strong>{confirmacionEliminar.titulo}</strong>?
                        </p>
                        <div className="PerfilModalAcciones">
                            <button
                                type="button"
                                className="PerfilModalBtnCancelar"
                                onClick={() => setConfirmacionEliminar(null)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="PerfilModalBtnEliminar"
                                onClick={handleConfirmarEliminar}
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}