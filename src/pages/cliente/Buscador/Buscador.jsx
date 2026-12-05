import { useLocation } from 'wouter'
import { useState } from 'react'
import './Buscador.css'

export default function Buscador({ filtrosAbiertos, onToggleFiltros }) {
    const [busqueda, setBusqueda] = useState('')
    const [location] = useLocation()
    if (location === '/pedidos' || location === '/perfil') return null

    const mostrarFiltros = location === '/exploracion'

    return (
        <div className="cliente-buscador">
            <div className="cliente-buscador-barra">
                <img className="cliente-buscador-lupa" src="/SearchCliente/explorar.png" alt="" />
                <input
                    className="cliente-buscador-input"
                    type="search"
                    placeholder="¿Qué tenés ganas de comer hoy?"

                    value={busqueda}
                    onChange={(event) => setBusqueda(event.target.value)}
                />
                {mostrarFiltros && (
                    <button
                        className="cliente-buscador-boton-filtros"
                        type="button"

                        onClick={onToggleFiltros}
                    >
                        <img src="/SearchCliente/filtros.png" alt="" />
                    </button>
                )}
            </div>
        </div>
    )
}
