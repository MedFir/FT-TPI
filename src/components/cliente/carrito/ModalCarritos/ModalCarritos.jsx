import './ModalCarritos.css'
import { useEffect } from 'react'
import ListaCarritos from '../ListaCarritos/ListaCarritos.jsx'

export default function ModalCarritos({ onClose }) {
    useEffect(() => {
        const overflowAnterior = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const cerrarConEscape = (event) => {
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', cerrarConEscape)

        return () => {
            document.body.style.overflow = overflowAnterior
            window.removeEventListener('keydown', cerrarConEscape)
        }
    }, [onClose])

    return (
        <div className="modal-carritos-overlay" onClick={onClose}>
            <div
                className="modal-carritos-contenido"
                role="dialog"
                aria-modal="true"
                aria-label="Carritos de compras"
                onClick={(event) => event.stopPropagation()}
            >
                <ListaCarritos compact onSelect={onClose} />
            </div>
        </div>
    )
}
