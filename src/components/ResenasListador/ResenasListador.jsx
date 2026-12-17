import './ResenasListador.css'
import { useEffect, useState } from 'react'
import Resena from '../resena/Resena.jsx'
import ModalImagen from '../resena/ModalImagen.jsx'
import { obtenerResenas } from '../../services/resenasService.js'

const RESENAS_POR_PAGINA = 3

export default function ResenasListador({ productoId, recargar = 0 }) {
    const [resenas, setResenas] = useState([])
    const [pagina, setPagina] = useState(1)
    const [totalResenas, setTotalResenas] = useState(0)
    const [imagenModal, setImagenModal] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [cargandoMas, setCargandoMas] = useState(false)

    useEffect(() => {
        let activo = true
        setCargando(true)

        // Cargo la primera página de 3 reseñas (solo las del producto recibido o de cualquier producto)
        obtenerResenas(productoId, 1, RESENAS_POR_PAGINA)
            .then((resp) => {
                if (activo) {
                    setResenas(resp.data || [])
                    setTotalResenas(resp.total || 0)
                    setPagina(1)
                }
            })
            .catch((error) => {
                console.error('Error al cargar reseñas:', error)
            })
            .finally(() => {
                if (activo) setCargando(false)
            })

        return () => {
            activo = false
        }
    }, [productoId, recargar])

    const hayMasResenas = resenas.length < totalResenas
    const hayResenasExtra = resenas.length > RESENAS_POR_PAGINA

    // Pido a la API la siguiente página de 3 reseñas y la agrego al listado
    const verMas = () => {
        const siguientePagina = pagina + 1
        setCargandoMas(true)

        obtenerResenas(productoId, siguientePagina, RESENAS_POR_PAGINA)
            .then((resp) => {
                setResenas((resenasActuales) => [...resenasActuales, ...(resp.data || [])])
                setTotalResenas(resp.total || 0)
                setPagina(siguientePagina)
            })
            .catch((error) => {
                console.error('Error al cargar más reseñas:', error)
            })
            .finally(() => {
                setCargandoMas(false)
            })
    }

    // Vuelvo a mostrar solo las 3 reseñas iniciales
    const verMenos = () => {
        setResenas((resenasActuales) => resenasActuales.slice(0, RESENAS_POR_PAGINA))
        setPagina(1)
    }

    return (
        <div className="ResenasListador">
            <h2 className="ResenasListadorTitulo">Reseñas que importan</h2>

            {/* Lista de reseñas */}
            {cargando ? (
                <p className="ResenasListadorVacio">Cargando reseñas...</p>
            ) : resenas.length > 0 ? (
                <div className="ResenasListadorLista">
                    {resenas.map((resena) => (
                        <Resena
                            key={resena.id}
                            resena={resena}
                            alternarModal={() => setImagenModal(resena.img_comentario)}
                        />
                    ))}
                </div>
            ) : (
                <p className="ResenasListadorVacio">Todavía no hay reseñas disponibles.</p>
            )}

            {/* Ver mas o Ver menos botones */}
            {(hayMasResenas || hayResenasExtra) && (
                <div className="ResenasListadorAcciones">
                    {hayResenasExtra && (
                        <button
                            type="button"
                            className="ResenasListadorBotonSecundario"
                            onClick={verMenos}
                        >
                            Ver menos
                        </button>
                    )}
                    {hayMasResenas && (
                        <button
                            type="button"
                            className="ResenasListadorBoton"
                            onClick={verMas}
                            disabled={cargandoMas}
                        >
                            {cargandoMas ? 'Cargando...' : 'Ver más'}
                        </button>
                    )}
                </div>
            )}

            {/* Imagen de reseña */}
            {imagenModal && (
                <ModalImagen
                    imagen={imagenModal}
                    alternarModal={() => setImagenModal(null)}
                />
            )}
        </div>
    )
}
