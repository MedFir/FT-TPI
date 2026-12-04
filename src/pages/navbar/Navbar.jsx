import './Navbar.css'
import { useState } from 'react'
import { useLocation } from 'wouter'

const opciones = ['Clientes', 'Empleados', 'Vendedores', 'Categorias']

export default function Navbar() {
    const [location, navigate] = useLocation()

    const rutas = ['/clientes', '/empleados', '/vendedores', '/categorias']

    return (
        <div className="navbar-admin">
            <div className="navbar-admin__logo" aria-label="KeKe YA!">
                <div>KeKe</div>
                <div>YA!</div>
            </div>

            <nav className="navbar-admin__nav" aria-label="Navegación de administración">
                {opciones.map((opcion, id) => (
                    <button
                        className={`navbar-admin__opcion ${location === rutas[id] ? 'navbar-admin__opcion--seleccionada' : ''}`}
                        key={id}
                        onClick={() => {navigate(rutas[id])}}
                        type="button"
                    >
                        {opcion}
                    </button>
                ))}
            </nav>

            <div className="navbar-admin__perfil">
                <div className="navbar-admin__avatar" aria-hidden="true">A</div>
                <div>Administrador</div>
            </div>
        </div>
    )
}
