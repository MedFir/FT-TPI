import { API_URL } from '../../../services/api.js'
import './ModalGestionUsuarios.css'

export default function ModalGestionUsuarios({
    actualizando = false,
    error = '',
    estadoCuenta = 'Activo',
    onCerrar,
    onCambiarEstado,
    rolId,
    usuario
}) {
    const nombreRol = rolId === 2 ? 'vendedor' : rolId === 3 ? 'empleado' : 'cliente'
    // construye la url completa de la foto usando el origen de API_URL
    const foto = usuario.imagen_url
        ? new URL(usuario.imagen_url, `${new URL(API_URL).origin}/`)
        : ''

    return (
        <div className="modal-gestion-usuarios">
            <p className="modal-gestion-usuarios__etiqueta">Detalle de {nombreRol}</p>
            <div className="modal-gestion-usuarios__panel">
                <div className="modal-gestion-usuarios__encabezado">
                    <div>
                        <h2>Cuenta de {nombreRol}</h2>
                        <p>Registro: {new Intl.DateTimeFormat('es-AR').format(new Date(usuario.created_at))}</p>
                    </div>
                    <button
                        className="modal-gestion-usuarios__ocultar"
                        onClick={onCerrar}
                        type="button"
                    >
                        Ocultar
                    </button>
                </div>

                <div className="modal-gestion-usuarios__persona">
                    <div className="modal-gestion-usuarios__foto">
                        <img
                            alt=""
                            src={foto ? foto.toString() : '/general/noImagenUser.png'}
                        />
                    </div>
                    <div className="modal-gestion-usuarios__nombre">
                        <p>Nombre y apellido</p>
                        <span>{usuario.nombre} {usuario.apellido}</span>
                    </div>
                </div>

                <div className="modal-gestion-usuarios__campo">
                    <p>Correo electrónico</p>
                    <div>{usuario.email}</div>
                </div>

                <div className="modal-gestion-usuarios__campo">
                    <p>DNI</p>
                    <div>{usuario.dni}</div>
                </div>

                {error && <p className="modal-gestion-usuarios__error">{error}</p>}

                <button
                    className="modal-gestion-usuarios__accion-cuenta"
                    disabled={actualizando}
                    onClick={onCambiarEstado}
                    type="button"
                >
                    {actualizando
                        ? estadoCuenta === 'Inactivo' ? 'Reactivando...' : 'Desactivando...'
                        : estadoCuenta === 'Inactivo' ? 'Reactivar Cuenta' : 'Desactivar Cuenta'}
                </button>
            </div>
        </div>
    )
}