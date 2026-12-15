import '../VistasCompartidas/Navbar.css'
import { useLocation } from 'wouter'
import { cerrarSesion } from '../../services/authService.js'
import obtenerUsuario from '../../services/usuarioService.js'

export default function Navbar() {
    const [location, navigate] = useLocation()
    const usuario = obtenerUsuario()

    const handleCerrarSesion = () => {
        cerrarSesion()
        window.location.assign('/iniciar-sesion')
    }

    return (
        <div className="navbar-panel">
            <div className="navbar-panel__logo">
                <img src="/general/logo-kekeya.png" alt="KeKe YA!" className="navbar-panel__logo-img" />
            </div>

            <div className="navbar-panel__nav">
                <button
                    className={`navbar-panel__opcion ${location === '/negocios' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/negocios')}
                    type="button"
                >
                    <img src="/NavbarPanel/locales.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Mis negocios</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/notificaciones' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/notificaciones')}
                    type="button"
                >
                    <img src="/NavbarPanel/notificaciones.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Notificaciones</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/perfil' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/perfil')}
                    type="button"
                >
                    <img src="/NavbarPanel/cuenta.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Perfil</span>
                </button>
            </div>

            <div className="navbar-panel__footer">
                <div className="navbar-panel__perfil">
                    <div className="navbar-panel__avatar">
                        <img
                            src={usuario?.imagen_url || '/general/usuarioAvatar.png'}
                            alt={usuario?.nombre}
                            className="navbar-panel__avatar-img"
                        />
                    </div>
                    <div className="navbar-panel__perfil-info">
                        <div className="navbar-panel__perfil-nombre">{usuario?.nombre}</div>
                        <div className="navbar-panel__perfil-rol">Empleado</div>
                    </div>
                </div>

                <button
                    type="button"
                    className="navbar-panel__logout"
                    onClick={handleCerrarSesion}
                >
                    <img
                        src="/general/logout.png"
                        alt=""
                        className="navbar-panel__logout-icono"
                    />
                    <span>Cerrar sesión</span>
                </button>
            </div>
        </div>
    )
}
