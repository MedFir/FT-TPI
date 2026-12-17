import './Resena.css'

export default function ModalImagen({ alternarModal, imagen = '/resenas/ejemploResena.webp' }) {
    return (
        <div className="ModalImagenFondo" onClick={alternarModal}>
            <div onClick={(e) => e.stopPropagation()}>
                <img src={imagen} alt="Imagen Comentario" />
            </div>
        </div>
    )
}