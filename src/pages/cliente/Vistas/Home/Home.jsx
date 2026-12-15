import './Home.css'
import { useState, useEffect } from 'react'

import TargetaCategorias from '../../../../components/cliente/CategoriaChiquita/CategoriaChiquita.jsx'
import ProductoVertical from '../../../../components/cliente/Producto/ProductoVertical/ProductoVertical.jsx'
import TargetaProductosRectangular from '../../../../components/cliente/Producto/ProductoRectangular/ProductoRectagunlar.jsx'
import ResenasListador from '../../../../components/ResenasListador/ResenasListador.jsx'
import NegocioRectangular from '../../../../components/Negocio/NegocioRectangular/NegocioRectangular.jsx'

import { obtenerCategorias } from '../../../../services/categoriasService.js'
import { obtenerProductos } from "../../../../services/productosService.js";
import { obtenerNegocios } from '../../../../services/negociosService.js'


export default function Home() {
    const [productos, setProductos] = useState([])
    const [negocios, setNegocios] = useState([])
    const [categorias, setCategorias] = useState([])

    useEffect(() => {
        obtenerProductos(4)
            .then((data) => {
                setProductos(data)
            })
            .catch((error) => {
                console.error("Error al cargar productos en Home:", error)
            })

        obtenerNegocios(3)
            .then((data) => {
                setNegocios(data)
            })
            .catch((error) => {
                console.error("Error al cargar negocios en Home:", error)
            })
        obtenerCategorias(1, 5)
            .then((data) => {
                setCategorias(data.data || [])
            })
            .catch((error) => {
                console.error("Error al cargar categorias en Home:", error)
            })
    }, [])

    const primerosProductos = productos.slice(0, 3)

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

        <ResenasListador />

        <h2>Negocios destacados</h2>
        <div className="NegociosLista">
            {negocios.map((negocio) => (
                <NegocioRectangular key={negocio.id} negocio={negocio} />
            ))}
        </div>

        <h2>Para vos</h2>
        <h3 className="home-recomendados-titulo" style={{color: "#77706C"}}>Recomendados segun tus gustos</h3>

        <div className="ListaParaVos">
            {productos.map((producto) => (
                <TargetaProductosRectangular key={producto.id} producto={producto} />
            ))}
        </div>
    </div>
}
