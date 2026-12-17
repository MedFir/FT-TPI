import { useLocation } from 'wouter'
import './Buscador.css'

export default function Buscador({ busqueda, setBusqueda, onToggleFiltros }) {
    const [location, navigate] = useLocation()
    const rutaActual = location.toLowerCase()

    if (rutaActual === '/pedidos' || rutaActual === '/perfil') return null

    const mostrarFiltros = rutaActual === '/exploracion'

    const navegarAExploracion = () => {
        navigate('/exploracion')
    }

    const buscar = (event) => {
        event.preventDefault()
        navegarAExploracion()
    }

    return (
        <div className="cliente-buscador">
            <form className="cliente-buscador-barra" onSubmit={buscar}>
                <button
                    className="cliente-buscador-boton-buscar"
                    type="submit"
                >
                    <img className="cliente-buscador-lupa" src="/SearchCliente/explorar.png" alt="" />
                </button>
                <input
                    className="cliente-buscador-input"
                    type="search"
                    placeholder="¿Qué tenés ganas de comer hoy?"
                    value={busqueda}
                    onChange={(event) => setBusqueda(event.target.value)}
                    onFocus={() => {
                        if (!mostrarFiltros) navegarAExploracion()
                    }}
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
            </form>
        </div>
    )
}
