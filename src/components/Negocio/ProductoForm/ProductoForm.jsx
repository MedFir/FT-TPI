import { useEffect, useState } from 'react'
import './ProductoForm.css'

export default function ProductoForm({
    producto = null,
    categorias = [],
    guardando = false,
    onGuardar,
    onCancelar,
}) {
    const [nombre, setNombre] = useState('')
    const [precio, setPrecio] = useState('')
    const [categoriaId, setCategoriaId] = useState('')
    const [disponible, setDisponible] = useState(true)
    const [descripcion, setDescripcion] = useState('')
    const [imagenArchivo, setImagenArchivo] = useState(null)
    const [previewUrl, setPreviewUrl] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        // Si se recibe un producto, se cargan sus datos en el formulario; si no, se resetea el formulario
        if (producto) {
            setNombre(producto.nombre || '')
            setPrecio(producto.precio !== undefined ? String(producto.precio) : '')
            setCategoriaId(producto.categoria_id ? String(producto.categoria_id) : '')
            setDisponible(Boolean(producto.esta_disponible))
            setDescripcion(producto.descripcion || '')
            setPreviewUrl(producto.imagen_url || '')
            setImagenArchivo(null)
        } else {
            setNombre('')
            setPrecio('')
            setCategoriaId('')
            setDisponible(true)
            setDescripcion('')
            setPreviewUrl('')
            setImagenArchivo(null)
        }
        setError('')
    }, [producto])

    // Generar URL de vista previa de la imagen seleccionada
    useEffect(() => {
        if (!imagenArchivo) return undefined
        const url = URL.createObjectURL(imagenArchivo)
        setPreviewUrl(url)
        return () => URL.revokeObjectURL(url)
    }, [imagenArchivo])

    // Manejar cambio de archivo de imagen
    function handleImagenChange(e) {
        const file = e.target.files?.[0]
        if (!file) return
        setImagenArchivo(file)
    }

    // Manejar envío del formulario
    function handleSubmit(e) {
        e.preventDefault()
        setError('')

        if (!nombre.trim()) {
            setError('El nombre del producto es obligatorio.')
            return
        }
        if (!precio || Number(precio) <= 0) {
            setError('El precio debe ser mayor a cero.')
            return
        }
        if (!categoriaId) {
            setError('Selecciona una categoría.')
            return
        }

        const formData = new FormData()
        formData.append('nombre', nombre.trim())
        formData.append('precio', String(Number(precio)))
        formData.append('categoria_id', String(categoriaId))
        formData.append('esta_disponible', disponible ? '1' : '0')
        formData.append('descripcion', descripcion.trim())
        if (imagenArchivo) {
            formData.append('imagen', imagenArchivo)
        }

        onGuardar(formData, producto?.id || null)
    }

    return (
        <form className="producto-form" onSubmit={handleSubmit}>
            <div className="producto-form__imagen-box">
                <input
                    type="file"
                    accept="image/*"
                    className="producto-form__file-input"
                    onChange={handleImagenChange}
                />
                {previewUrl ? (
                    <>
                        <img
                            src={previewUrl}
                            alt={nombre || 'Producto'}
                            className="producto-form__imagen-preview"
                        />
                        <span className="producto-form__imagen-editar" title="Cambiar imagen">
                            <img src="/iconos/editar.png" alt="Editar imagen" />
                        </span>
                    </>
                ) : (
                    <div className="producto-form__imagen-vacia">
                        <span className="producto-form__imagen-icono">🖼️</span>
                        <span>Agregar imagen</span>
                    </div>
                )}
            </div>

            <input
                type="text"
                className="producto-form__input"
                placeholder="Nombre del producto"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
            />

            <input
                type="number"
                min="0"
                step="0.01"
                className="producto-form__input producto-form__input--precio"
                placeholder="Precio"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
            />

            <select
                className="producto-form__select"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
            >
                <option value="">Selecciona categoría</option>
                {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                        {cat.nombre_cat || cat.nombre}
                    </option>
                ))}
            </select>

            <div className="producto-form__disponible">
                <span>{producto ? 'Disponible:' : 'Estado inicial:'}</span>
                <button
                    type="button"
                    className={`producto-form__switch ${
                        disponible ? 'producto-form__switch--activo' : ''
                    }`}
                    onClick={() => setDisponible((prev) => !prev)}
                >
                    <span className="producto-form__switch-thumb">
                        {disponible ? 'SI' : 'NO'}
                    </span>
                </button>
            </div>

            <textarea
                className="producto-form__textarea"
                placeholder="Descripción"
                rows={4}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
            />

            {error && <p className="producto-form__error">{error}</p>}

            <div className="producto-form__botones">
                <button
                    type="submit"
                    className="producto-form__btn producto-form__btn--confirmar"
                    disabled={guardando}
                >
                    {guardando ? 'Guardando...' : 'Confirmar cambios'}
                </button>
                <button
                    type="button"
                    className="producto-form__btn producto-form__btn--cancelar"
                    onClick={onCancelar}
                    disabled={guardando}
                >
                    Cancelar
                </button>
            </div>
        </form>
    )
}
