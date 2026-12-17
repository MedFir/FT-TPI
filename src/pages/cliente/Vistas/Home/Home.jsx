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
    const [cargandoProductos, setCargandoProductos] = useState(true)
    const [cargandoNegocios, setCargandoNegocios] = useState(true)
    const [cargandoCategorias, setCargandoCategorias] = useState(true)

    useEffect(() => {
        let activo = true

        obtenerProductos(4)
            .then((data) => {
                if (activo) setProductos(data)
            })
            .catch((error) => {
                console.error("Error al cargar productos en Home:", error)
            })
            .finally(() => {
                if (activo) setCargandoProductos(false)
            })

        obtenerNegocios(3)
            .then((data) => {
                if (activo) setNegocios(data)
            })
            .catch((error) => {
                console.error("Error al cargar negocios en Home:", error)
            })
            .finally(() => {
                if (activo) setCargandoNegocios(false)
            })

        obtenerCategorias(1, 5)
            .then((data) => {
                if (activo) setCategorias(data.data || [])
            })
            .catch((error) => {
                console.error("Error al cargar categorias en Home:", error)
            })
            .finally(() => {
                if (activo) setCargandoCategorias(false)
            })

        return () => {
            activo = false
        }
    }, [])

    const primerosProductos = productos.slice(0, 3)

    return <div className='HomeCliente'>

        <h2>Categorias</h2>
        <div className='CategoriasLista'>
            {cargandoCategorias ? (
                <p className="home-estado-carga">Cargando categorías...</p>
            ) : (
                categorias.map((categoria) => (
                    <TargetaCategorias key={categoria.id} categoria={categoria} />
                ))
            )}
        </div>

        <h2>Productos destacados</h2>
        <div className='ProductosDestacados'>
            {cargandoProductos ? (
                <p className="home-estado-carga">Cargando productos...</p>
            ) : (
                primerosProductos.map((producto) => (
                    <ProductoVertical key={producto.id} producto={producto} />
                ))
            )}
        </div>

        <ResenasListador />

        <h2>Negocios destacados</h2>
        <div className="NegociosLista">
            {cargandoNegocios ? (
                <p className="home-estado-carga">Cargando negocios...</p>
            ) : (
                negocios.map((negocio) => (
                    <NegocioRectangular key={negocio.id} negocio={negocio} />
                ))
            )}
        </div>

        <h2>Para vos</h2>
        <h3 className="home-recomendados-titulo" style={{color: "#77706C"}}>Recomendados segun tus gustos</h3>

        <div className="ListaParaVos">
            {cargandoProductos ? (
                <p className="home-estado-carga">Cargando productos...</p>
            ) : (
                productos.map((producto) => (
                    <TargetaProductosRectangular key={producto.id} producto={producto} />
                ))
            )}
        </div>
    </div>
}
