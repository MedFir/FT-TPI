import { getUploadImageUrl } from '../../../../services/api'
import './FilaEmpleado.css'

// Fila individual de un empleado vinculado en EquipoNegocio
export default function FilaEmpleado({ empleado, onEliminar }) {
    const nombreCompleto = `${empleado.nombre} ${empleado.apellido}`

    return (
        <div className="fila-empleado">
            <div className="fila-empleado__info">
                <div className="fila-empleado__avatar">
                    <img
                        src={getUploadImageUrl(empleado.imagen_url)}
                        alt={nombreCompleto}
                        className="fila-empleado__avatar-img"
                    />
                </div>
                <div className="fila-empleado__datos">
                    <span className="fila-empleado__nombre">{nombreCompleto}</span>
                    <span className="fila-empleado__email">{empleado.email}</span>
                </div>
            </div>

            <button
                type="button"
                className="fila-empleado__eliminar-btn"
                onClick={() => onEliminar(empleado)}
            >
                Eliminar
            </button>
        </div>
    )
}