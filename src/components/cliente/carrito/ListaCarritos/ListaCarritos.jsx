import './ListaCarritos.css'
import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { obtenerCantidadArticulos, obtenerCarritos, suscribirCarritos } from '../../../../services/carritoService.js'

export default function ListaCarritos({ compact = false, onSelect }) {
    const [carritos, setCarritos] = useState(() => obtenerCarritos())
    const [, setLocation] = useLocation()

    useEffect(() => suscribirCarritos(() => setCarritos(obtenerCarritos())), [])

    return (
        <section className={`lista-carritos ${compact ? 'lista-carritos-compacta' : ''}`}>
            <h1>Carritos de compras</h1>
            <div className="lista-carritos-elementos">
                {carritos.length === 0 ? (
                    <p className="lista-carritos-vacia">Todavía no tienes carritos.</p>
                ) : carritos.map((carrito, index) => {
                    const enEnvio = carrito.estado === 'enviado'
                    const cantidadArticulos = obtenerCantidadArticulos(carrito)
                    return (
                        <article className="lista-carrito-item" key={carrito.id}>
                            <p className="lista-carrito-nombre">
                                Carrito {index + 1}: “{carrito.negocio}”
                            </p>
                            {enEnvio ? (
                                <button
                                    className="lista-carrito-seguimiento"
                                    type="button"
                                    onClick={() => {
                                        setLocation(`/carrito/${carrito.id}/seguimiento`)
                                        onSelect?.()
                                    }}
                                >
                                    Ver seguimiento de envío
                                </button>
                            ) : (
                                <>
                                    <span className="lista-carrito-cantidad">
                                        {cantidadArticulos} {cantidadArticulos === 1 ? 'Artículo' : 'Artículos'}
                                    </span>
                                    <button
                                        className="lista-carrito-ver"
                                        type="button"
                                        onClick={() => {
                                            setLocation(`/carrito/${carrito.id}`)
                                            onSelect?.()
                                        }}
                                    >
                                        Ver carrito
                                    </button>
                                </>
                            )}
                        </article>
                    )
                })}
            </div>
        </section>
    )
}
