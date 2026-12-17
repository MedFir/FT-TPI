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

            <div className="navbar-panel__subtitulo">ADMINISTRACIÓN</div>

            <div className="navbar-panel__nav">
                <button
                    className={`navbar-panel__opcion ${location === '/clientes' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/clientes')}
                    type="button"
                >
                    <img src="/NavbarPanel/cuenta.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Clientes</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/empleados' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/empleados')}
                    type="button"
                >
                    <img src="/NavbarPanel/empleados.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Empleados</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/vendedores' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/vendedores')}
                    type="button"
                >
                    <img src="/NavbarPanel/locales.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Vendedores</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/categorias' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/categorias')}
                    type="button"
                >
                    <img src="/NavbarPanel/categorias.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Categorias</span>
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
                        <div className="navbar-panel__perfil-rol">Administrador</div>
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
