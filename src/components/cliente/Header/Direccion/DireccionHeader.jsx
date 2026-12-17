import './DireccionHeader.css'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'
import { obtenerUsuarioActual } from '../../../../services/authService.js'
import { obtenerUbicaciones } from '../../../../services/direccionesService.js'

export default function DireccionHeader() {
    const usuario = obtenerUsuarioActual()
    const [direccionSeleccionada, setDireccionSeleccionada] = useState(null)

    // carga las ubicaciones del usuario y escucha cambios para actualizar el header
    useEffect(() => {
        if (!usuario) return

        // consulta las ubicaciones y deja activa la marcada o la primera
        function cargarDireccionActiva() {
            obtenerUbicaciones()
                .then((data) => {
                    const activa = data.find((direccion) => direccion.seleccionada) ?? data[0] ?? null
                    setDireccionSeleccionada(activa)
                })
                .catch(() => {
                    setDireccionSeleccionada(null)
                })
        }

        cargarDireccionActiva()
        window.addEventListener('ubicacionSeleccionadaCambio', cargarDireccionActiva)

        return () => {
            window.removeEventListener('ubicacionSeleccionadaCambio', cargarDireccionActiva)
        }
    }, [usuario?.id])

    if (!usuario) {
        return (
            <a href="/iniciar-sesion" className="cliente-header-direccion header-iniciar-sesion">
                Iniciar sesión
            </a>
        )
    }

    return (
        <Link href="/perfil" className="cliente-header-direccion">
            <span className="cliente-header-direccion-punto" />
            {direccionSeleccionada ? (
                <span>{direccionSeleccionada.nombre_direccion} - {direccionSeleccionada.calle} {direccionSeleccionada.numero}</span>
            ) : (
                <span>Sin direccion seleccionada</span>
            )}
        </Link>
    )
}