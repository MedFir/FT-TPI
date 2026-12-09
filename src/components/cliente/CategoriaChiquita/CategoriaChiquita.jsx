import './CategoriaChiquita.css'

export default function Categorias({categoria}) {
    return(
        <button className='CategoriaChiquita'>
            <img src="../../../../categorias/images(2).webp"/>
            <p>{categoria.nombre_cat}</p>
        </button>
    )
}