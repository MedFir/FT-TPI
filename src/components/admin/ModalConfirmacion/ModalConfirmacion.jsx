import './ModalConfirmacion.css'

export default function ModalConfirmacion({
    titulo,
    mensaje,
    textoConfirmar = 'Confirmar',
    cargando = false,
    error = '',
    onConfirmar,
    onCancelar,
}) {
    return (
        <div className="admin-modal-confirmacion">
            <div className="admin-modal-confirmacion__panel">
                <h2 className="admin-modal-confirmacion__titulo">{titulo}</h2>
                <p className="admin-modal-confirmacion__mensaje">{mensaje}</p>

                {error && (
                    <p className="admin-modal-confirmacion__error">
                        {error}
                    </p>
                )}

                <div className="admin-modal-confirmacion__acciones">
                    <button
                        className="admin-modal-confirmacion__boton admin-modal-confirmacion__boton--cancelar"
                        disabled={cargando}
                        onClick={onCancelar}
                        type="button"
                    >
                        Cancelar
                    </button>
                    <button
                        className="admin-modal-confirmacion__boton admin-modal-confirmacion__boton--confirmar"
                        disabled={cargando}
                        onClick={onConfirmar}
                        type="button"
                    >
                        {cargando ? 'Procesando...' : textoConfirmar}
                    </button>
                </div>
            </div>
        </div>
    )
}
