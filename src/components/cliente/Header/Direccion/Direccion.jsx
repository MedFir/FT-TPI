import './Direccion.css'
import { Link } from 'wouter'
import { obtenerUsuarioActual } from '../../../../services/authService.js'
import direcciones from '../../../../services/direccionesService.js'

export default function Direccion() {
    const usuario = obtenerUsuarioActual()
    const direccionSeleccionada =
        direcciones.find((direccion) => direccion.seleccionada) ?? direcciones[0] ?? null

    if (!usuario) {
        return (
            <a href="/iniciar-sesion" className="cliente-header-direccion header-iniciar-sesion">
                Iniciar sesión
            </a>
        )
    }

    return (
        <Link href="/perfil" className="cliente-header-direccion">
            <span className="cliente-header-direccion-punto" aria-hidden="true" />
            {direccionSeleccionada ? (
                <span>{direccionSeleccionada.nombre_direccion} - {direccionSeleccionada.calle} {direccionSeleccionada.numero}</span>
            ) : (
                <span>Sin direccion seleccionada</span>
            )}
        </Link>
    )
}
