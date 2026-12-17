import { useEffect, useState } from 'react'
import '../AdministrarUsuarios.css'
import ListadoUsuarios from '../../../../components/admin/Listado/Listado.jsx'
import ModalConfirmacion from '../../../../components/admin/ModalConfirmacion/ModalConfirmacion.jsx'
import ModalGestionUsuarios from '../../../../components/admin/modalGestionUsuarios/ModalGestionUsuarios.jsx'
import {
    actualizarEstadoUsuario,
    obtenerUsuarios
} from '../../../../services/usuariosService.js'

export default function AdministrarClientes() {
    const [clientes, setClientes] = useState([])
    const [cargando, setCargando] = useState(true)
    const [actualizandoCuenta, setActualizandoCuenta] = useState(false)
    const [error, setError] = useState('')
    const [clienteSeleccionado, setClienteSeleccionado] = useState(null)
    const [confirmacionAbierta, setConfirmacionAbierta] = useState(false)
    const [totalPaginas, setTotalPaginas] = useState(1)
    const [totalRegistros, setTotalRegistros] = useState(0)
    const [offset, setOffset] = useState(0)
    const [estadoActual, setEstadoActual] = useState('todos')
    const ROL_ID = 4

    function obtenerRangoFecha(filtro) {
        if (filtro === 'todas') return [undefined, undefined]
        const hasta = new Date()
        const desde = new Date(hasta)

        if (filtro === 'mes') {
            desde.setDate(1)
        } else if (filtro === '7dias') {
            desde.setDate(desde.getDate() - 6)
        } else if (filtro === '30dias') {
            desde.setDate(desde.getDate() - 29)
        }

        const formatear = (fecha) => [
            fecha.getFullYear(),
            String(fecha.getMonth() + 1).padStart(2, '0'),
            String(fecha.getDate()).padStart(2, '0')
        ].join('-')

        return [formatear(desde), formatear(hasta)]
    }

    async function actualizarListado(
        pagina = 1,
        limit = 10,
        busqueda = '',
        orden = 'ASC',
        ordenarPor = 'nombre',
        fechaRegistro = 'todas',
        estado = 'todos',
        rolId = ROL_ID
    ) {
        setEstadoActual(estado)
        const [fechaDesde, fechaHasta] = obtenerRangoFecha(fechaRegistro)

        setCargando(true)
        setError('')

        try {
            const respuesta = await obtenerUsuarios(
                pagina,
                limit,
                busqueda,
                fechaDesde,
                fechaHasta,
                estado,
                ordenarPor,
                orden,
                rolId
            )

            setClientes(respuesta.data)
            setTotalPaginas(respuesta.totalPaginas || 1)
            setTotalRegistros(respuesta.cantidadRegistros)
            setOffset(respuesta.offset)
        } catch (errorCarga) {
            setError(errorCarga.response?.data?.message
                || errorCarga.response?.data?.error
                || 'No se pudieron cargar los clientes.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        obtenerUsuarios(1, 10, '', undefined, undefined, 'todos', 'nombre', 'ASC', ROL_ID)
            .then((respuesta) => {
                setClientes(respuesta.data)
                setTotalPaginas(respuesta.totalPaginas || 1)
                setTotalRegistros(respuesta.cantidadRegistros)
                setOffset(respuesta.offset)
            })
            .catch((errorCarga) => {
                setError(errorCarga.response?.data?.message
                    || errorCarga.response?.data?.error
                    || 'No se pudieron cargar los clientes.')
            })
            .finally(() => setCargando(false))
    }, [])

    async function cambiarEstadoCliente(cliente) {
        const cuentaInactiva = Number(cliente.eliminado) === 1

        setActualizandoCuenta(true)
        setError('')

        try {
            await actualizarEstadoUsuario(cliente.id, !cuentaInactiva)

            if (estadoActual !== 'todos') {
                setClientes((actuales) => actuales.filter((elemento) => elemento.id !== cliente.id))
                setTotalRegistros((actual) => Math.max(0, actual - 1))
                setTotalPaginas(Math.max(1, Math.ceil(Math.max(0, totalRegistros - 1) / 10)))
            } else {
                setClientes((actuales) => actuales.map((elemento) => (
                    elemento.id === cliente.id
                        ? { ...elemento, eliminado: cuentaInactiva ? 0 : 1 }
                        : elemento
                )))
            }
            setConfirmacionAbierta(false)
            setClienteSeleccionado(null)
        } catch (errorCambioEstado) {
            setError(errorCambioEstado.response?.data?.message
                || errorCambioEstado.response?.data?.error
                || `No se pudo ${cuentaInactiva ? 'reactivar' : 'desactivar'} la cuenta.`)
        } finally {
            setActualizandoCuenta(false)
        }
    }

    const estadoCuenta = clienteSeleccionado
        ? Number(clienteSeleccionado.eliminado) === 1 ? 'Inactivo' : 'Activo'
        : 'Activo'

    return (
        <div className="vendedores-page">
            <div className="vendedores-page__barra">
                <div className="vendedores-page__migas">
                    <span>Administración</span>
                    <span>/</span>
                    <span>Clientes</span>
                </div>
                <div className="vendedores-page__cuenta">
                    <strong>Superadmin</strong>
                    <span>Cuenta principal</span>
                </div>
            </div>

            <div className="vendedores-page__contenido">
                <div className="vendedores-page__titulo">
                    <h1>Clientes</h1>
                    <p>Administra las cuentas y consulta la información de los clientes.</p>
                </div>

                {error && !clienteSeleccionado && (
                    <p className="vendedores-page__error">{error}</p>
                )}

                <div className={`vendedores-page__cuerpo ${clienteSeleccionado ? 'vendedores-page__cuerpo--detalle' : ''}`}>
                    <ListadoUsuarios
                        usuarios={clientes}
                        cargando={cargando}
                        offset={offset}
                        pasarPagina={actualizarListado}
                        seleccionarUsuario={setClienteSeleccionado}
                        rolId={ROL_ID}
                        totalPaginas={totalPaginas}
                        totalRegistros={totalRegistros}
                    />

                    {clienteSeleccionado && (
                        <ModalGestionUsuarios
                            actualizando={actualizandoCuenta}
                            error={error}
                            rolId={ROL_ID}
                            estadoCuenta={estadoCuenta}
                            onCerrar={() => {
                                setConfirmacionAbierta(false)
                                setClienteSeleccionado(null)
                            }}
                            onCambiarEstado={() => {
                                setError('')
                                setConfirmacionAbierta(true)
                            }}
                            usuario={clienteSeleccionado}
                        />
                    )}

                    {confirmacionAbierta && clienteSeleccionado && (
                        <ModalConfirmacion
                            cargando={actualizandoCuenta}
                            error={error}
                            mensaje={`¿Estás seguro de que quieres ${estadoCuenta === 'Inactivo' ? 'reactivar' : 'desactivar'} la cuenta de ${clienteSeleccionado.nombre} ${clienteSeleccionado.apellido}?`}
                            onCancelar={() => setConfirmacionAbierta(false)}
                            onConfirmar={() => cambiarEstadoCliente(clienteSeleccionado)}
                            textoConfirmar={estadoCuenta === 'Inactivo' ? 'Reactivar' : 'Desactivar'}
                            titulo="Confirmar cambio de estado"
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
