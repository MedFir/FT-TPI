import '../VistasCompartidas/Navbar.css'
import './Navbar.css'
import { useLocation } from 'wouter'
import { cerrarSesion } from '../../services/authService.js'
import obtenerUsuario from '../../services/usuarioService.js'

export default function Navbar({ nombreNegocio = 'Negocio', imagenNegocio = '/NavbarPanel/locales.png', cargando = false }) {
    const [location, navigate] = useLocation()
    const usuario = obtenerUsuario()
    const rolTexto = usuario?.rol || (Number(usuario?.rol_id ?? usuario?.id_rol) === 2 ? 'Vendedor' : 'Empleado')

    const handleCerrarSesion = () => {
        cerrarSesion()
        window.location.assign('/iniciar-sesion')
    }

    return (
        <div className="navbar-panel">
            <div className="navbar-negocio__logo">
                <img
                    src={imagenNegocio}
                    alt={nombreNegocio}
                    className="navbar-negocio__logo-img"
                />
            </div>

            <h2 className="navbar-negocio__nombre">{cargando ? 'Cargando...' : nombreNegocio}</h2>

            <div className="navbar-panel__nav">
                <button
                    className={`navbar-panel__opcion ${location === '/pedidos' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/pedidos')}
                    type="button"
                >
                    <img src="/NavbarPanel/pedidos.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Pedidos</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/historial-pedidos' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/historial-pedidos')}
                    type="button"
                >
                    <img src="/NavbarPanel/locales.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Historial</span>
                </button>
                <button
                    className={`navbar-panel__opcion ${location === '/productos' ? 'navbar-panel__opcion--seleccionada' : ''}`}
                    onClick={() => navigate('/productos')}
                    type="button"
                >
                    <img src="/NavbarPanel/productos.png" alt="" className="navbar-panel__opcion-icono" />
                    <span>Productos</span>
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
                        <div className="navbar-panel__perfil-rol">{rolTexto}</div>
                    </div>
                </div>

                <a href="/" className="navbar-negocio__volver">
                    <span className="navbar-negocio__volver-icono">
                        <img src="/iconos/volver.png" alt="" className="navbar-negocio__volver-img" />
                    </span>
                    <span>Volver al inicio</span>
                </a>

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
