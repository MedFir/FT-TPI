import './CategoriaChiquita.css'
import { useLocation } from 'wouter'

export default function CategoriaChiquita({ categoria }) {
    const [, setLocation] = useLocation()

    return (
        <button
            type="button"
            className="CategoriaChiquita"
            onClick={() => setLocation(`/exploracion?categoria=${encodeURIComponent(categoria.id)}`)}
        >
            <p>{categoria.nombre_cat}</p>
        </button>
    )
}