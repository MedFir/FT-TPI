import './Home.css'
import { useState, useEffect } from 'react'

import TargetaCategorias from '../../../../components/cliente/CategoriaChiquita/CategoriaChiquita.jsx'
import ProductoVertical from '../../../../components/cliente/Producto/ProductoVertical/ProductoVertical.jsx'
import TargetaProductosRectangular from '../../../../components/cliente/Producto/ProductoRectangular/ProductoRectagunlar.jsx'
import TargetaResenas from '../../../../components/resena/Resena.jsx'
import NegocioRectangular from '../../../../components/Negocio/NegocioRectangular/NegocioRectangular.jsx'

import ModalImagen from '../../../../components/resena/ModalImagen.jsx'

import { obtenerCategorias } from '../../../../services/categoriasService.js'
import { obtenerProductos } from "../../../../services/productosService.js";
import resenas from '../../../../services/resenasService.js'
import { obtenerNegocios } from '../../../../services/negociosService.js'


export default function Home() {
    const [modalImagen, setModalImagen] = useState(false)
    const [productos, setProductos] = useState([])
    const [negocios, setNegocios] = useState([])
    const [categorias, setCategorias] = useState([])

    useEffect(() => {
        obtenerProductos()
            .then((data) => {
                setProductos(data)
            })
            .catch((error) => {
                console.error("Error al cargar productos en Home:", error)
            })

        obtenerNegocios()
            .then((data) => {
                setNegocios(data)
            })
            .catch((error) => {
                console.error("Error al cargar negocios en Home:", error)
            })
        obtenerCategorias(5)
            .then((data) => {
                setCategorias(data)
            })
            .catch((error) => {
                console.error("Error al cargar categorias en Home:", error)
            })
    }, [])

    const alternarModal = () => {
        setModalImagen(!modalImagen)
    }

    const primerosProductos = productos.slice(0, 3)
    const cuatroProductos = productos.slice(0, 4)
    const primerasResenas = resenas.slice(0, 2)
    const primerosNegocios = negocios.slice(0, 3)

    return <div className='HomeCliente'>

        <h2>Categorias</h2>
        <div className='CategoriasLista'>
            {categorias.map((categoria) => (
                <TargetaCategorias key={categoria.id} categoria={categoria} />
            ))}
        </div>

        <h2>Productos destacados</h2>
        <div className='ProductosDestacados'>
            {primerosProductos.map((producto) => (
                <ProductoVertical key={producto.id} producto={producto} />
            ))}
        </div>

        <h2>Reseñas que importan</h2>
        <div className="ResenasLista">
            {primerasResenas.map((resena) => (
                <TargetaResenas key={resena.id} resena={resena} alternarModal={alternarModal} />
            ))}
        </div>

        <h2>Negocios destacados</h2>
        <div className="NegociosLista">
            {primerosNegocios.map((negocio) => (
                <NegocioRectangular key={negocio.id} negocio={negocio} />
            ))}
        </div>

        <h2>Para vos</h2>
        <h3 className="home-recomendados-titulo" style={{color: "#77706C"}}>Recomendados segun tus gustos</h3>

        <div className="ListaParaVos">
            {cuatroProductos.map((producto) => (
                <TargetaProductosRectangular key={producto.id} producto={producto} />
            ))}
        </div>
        {modalImagen &&
            <ModalImagen alternarModal={alternarModal} />
        }

    </div>
}
