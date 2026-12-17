import { useState, useEffect } from 'react'
import { useLocation, useSearch } from 'wouter'
import './Exploracion.css'
import ProductoHorizontal from '../../../../components/cliente/Producto/ProductoHorizontal/ProductoHorizontal.jsx'
import NegocioHorizontal from '../../../../components/Negocio/NegocioHorizontal/NegocioHorizontal.jsx'
import FiltrosProductos from '../../../../components/cliente/Exploracion/FiltrosProductos/FiltrosProductos.jsx'
import FiltrosNegocios from '../../../../components/cliente/Exploracion/FiltrosNegocios/FiltrosNegocios.jsx'
import SelectorBusqueda from '../../../../components/cliente/Exploracion/SelectorBusqueda/SelectorBusqueda.jsx'
import { obtenerProductos } from "../../../../services/productosService.js";
import { obtenerNegocios } from '../../../../services/negociosService.js'

export default function Exploracion({ filtrosAbiertos, busqueda }) {
    const search = useSearch()
    const [, setLocation] = useLocation()
    const categoria = new URLSearchParams(search).get('categoria') || 'todas'
    const [productos, setProductos] = useState([])
    const [negocios, setNegocios] = useState([])
    const [cargandoProductos, setCargandoProductos] = useState(true)
    const [cargandoNegocios, setCargandoNegocios] = useState(true)
    const [tipoBusqueda, setTipoBusqueda] = useState('productos')
    const [filtros, setFiltros] = useState({
        orden: 'precio-ascendente',
        precioMinimo: '',
        precioMaximo: '',
    })
    const [filtrosNegocios, setFiltrosNegocios] = useState({
        estado: 'todos',
        orden: 'nombre',
    })

    const cambiarCategoria = (nuevaCategoria) => {
        const parametros = new URLSearchParams(search)
        if (nuevaCategoria === 'todas') {
            parametros.delete('categoria')
        } else {
            parametros.set('categoria', nuevaCategoria)
        }

        const query = parametros.toString()
        setLocation(`/exploracion${query ? `?${query}` : ''}`)
    }

    useEffect(() => {
        let activo = true

        const ordenarPor = filtros.orden === 'nombre' ? 'nombre' : 'precio'
        const orden = filtros.orden === 'precio-descendente' ? 'DESC' : 'ASC'

        obtenerProductos(
            15,
            busqueda.trim() || undefined,
            categoria === 'todas' ? undefined : categoria,
            filtros.precioMinimo === '' ? undefined : filtros.precioMinimo,
            filtros.precioMaximo === '' ? undefined : filtros.precioMaximo,
            ordenarPor,
            orden
        )
            .then((data) => {
                if (activo) setProductos(data)
            })
            .catch((error) => {
                console.error("Error al cargar productos en Exploracion:", error)
            })
            .finally(() => {
                if (activo) setCargandoProductos(false)
            })

        return () => {
            activo = false
        }
    }, [busqueda, filtros, categoria])

    useEffect(() => {
        let activo = true

        const estado = filtrosNegocios.estado === 'abiertos'
            ? 'abierto'
            : filtrosNegocios.estado === 'cerrados'
                ? 'cerrado'
                : 'todos'
        const ordenarPor = filtrosNegocios.orden === 'apertura'
            ? 'horario_apertura'
            : filtrosNegocios.orden === 'clausura'
                ? 'horario_cierre'
                : 'nombre'

        obtenerNegocios(null, null, {
            busqueda,
            estado,
            ordenarPor,
            orden: 'ASC',
        })
            .then((data) => {
                if (activo) setNegocios(data)
            })
            .catch((error) => {
                console.error("Error al cargar negocios en Exploracion:", error)
            })
            .finally(() => {
                if (activo) setCargandoNegocios(false)
            })

        return () => {
            activo = false
        }
    }, [busqueda, filtrosNegocios.estado, filtrosNegocios.orden])

    return (
        <div className="cliente-exploracion">


            {filtrosAbiertos &&
                (tipoBusqueda === 'productos' ? (
                    <FiltrosProductos
                        filtros={{ ...filtros, categoria }}
                        setFiltros={setFiltros}
                        onCambiarCategoria={cambiarCategoria}
                    />
                ) : (
                    <FiltrosNegocios filtros={filtrosNegocios} setFiltros={setFiltrosNegocios} />
                ))
            }


            <SelectorBusqueda tipoBusqueda={tipoBusqueda} onCambiarTipo={setTipoBusqueda} />


            {tipoBusqueda === 'negocios' ? (
                cargandoNegocios ? (
                    <p className="cliente-exploracion-sin-resultados">
                        Cargando negocios...
                    </p>
                ) : negocios.length > 0 ? (
                    negocios.map((negocio) => (
                        <NegocioHorizontal key={negocio.id} negocio={negocio} />
                    ))
                ) : (
                    <p className="cliente-exploracion-sin-resultados">
                        No hay negocios con esos filtros.
                    </p>
                )
            ) : (
                cargandoProductos ? (
                    <p className="cliente-exploracion-sin-resultados">
                        Cargando productos...
                    </p>
                ) : productos.length > 0 ? (
                    productos.map((producto) => (
                        <ProductoHorizontal key={producto.id} producto={producto} />
                    ))
                ) : (
                    <p className="cliente-exploracion-sin-resultados">
                        No hay productos con esos filtros.
                    </p>
                )
            )}
        </div>
    )
}
