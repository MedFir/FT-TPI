import { useState, useEffect } from 'react'
import './Exploracion.css'
import ProductoHorizontal from '../../../../components/cliente/Producto/ProductoHorizontal/ProductoHorizontal.jsx'
import NegocioHorizontal from '../../../../components/Negocio/NegocioHorizontal/NegocioHorizontal.jsx'
import FiltrosProductos from '../../../../components/cliente/Exploracion/FiltrosProductos/FiltrosProductos.jsx'
import FiltrosNegocios from '../../../../components/cliente/Exploracion/FiltrosNegocios/FiltrosNegocios.jsx'
import SelectorBusqueda from '../../../../components/cliente/Exploracion/SelectorBusqueda/SelectorBusqueda.jsx'
import { obtenerProductos } from "../../../../services/productosService.js";
import { obtenerNegocios, negocioEstaAbierto } from '../../../../services/negociosService.js'

const DIAS_SEMANA = ['D', 'L', 'MA', 'MI', 'J', 'V', 'S']

export default function Exploracion({ filtrosAbiertos }) {

    const [productos, setProductos] = useState([])
    const [negocios, setNegocios] = useState([])
    const [cargandoProductos, setCargandoProductos] = useState(true)
    const [cargandoNegocios, setCargandoNegocios] = useState(true)

    useEffect(() => {
        let activo = true

        obtenerProductos(15)
            .then((data) => {
                if (activo) setProductos(data)
            })
            .catch((error) => {
                console.error("Error al cargar productos en Exploracion:", error)
            })
            .finally(() => {
                if (activo) setCargandoProductos(false)
            })

        obtenerNegocios(15)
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
    }, [])


    //Valor default para la seleccion de que ver en navegacion
    const [tipoBusqueda, setTipoBusqueda] = useState('productos')

    //Valores default para filtros para productos
    const [filtros, setFiltros] = useState({
        orden: 'precio-ascendente',
        categoria: 'todas',
        precioMinimo: '',
        precioMaximo: '',
    })
    //Se configura los precios default
    const precioMinimo = Number(filtros.precioMinimo) || 0
    const precioMaximo = Number(filtros.precioMaximo) || Infinity

    //Valores default para filtros para negocios
    const [filtrosNegocios, setFiltrosNegocios] = useState({
        estado: 'todos',
        orden: 'nombre',
    })
    //Se obtiene el tiempo actual para saber si un negocio abrio o no a la hora de filtrarlos.
    const ahora = new Date()
    const diaActual = DIAS_SEMANA[ahora.getDay()]

    const obtenerHorarioHoy = (negocio) => {
        return negocio.horarios?.find(
            (h) => h.dia === diaActual && h.activo && h.horario_apertura && h.horario_clausura
        ) ?? null
    }


    //Aqui se generan los arrays de objetos de productos/negocios filtrados segun los formularios de filtros.
    const productosFiltrados = [...productos]
        .filter((producto) => filtros.categoria === 'todas' || String(producto.categoria_id) === filtros.categoria)
        .filter((producto) => producto.precio >= precioMinimo && producto.precio <= precioMaximo)
        .sort((a, b) => {
            if (filtros.orden === 'precio-descendente') return b.precio - a.precio
            if (filtros.orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es')
            return a.precio - b.precio
        })

    const negociosFiltrados = [...negocios]
        .filter((negocio) => {
            if (filtrosNegocios.estado === 'todos') return true
            return negocioEstaAbierto(negocio) === (filtrosNegocios.estado === 'abiertos')
        })
        .sort((a, b) => {
            if (filtrosNegocios.orden === 'apertura') {
                const aperturaA = obtenerHorarioHoy(a)?.horario_apertura ?? '99:99'
                const aperturaB = obtenerHorarioHoy(b)?.horario_apertura ?? '99:99'
                return aperturaA.localeCompare(aperturaB)
            }
            if (filtrosNegocios.orden === 'clausura') {
                const clausuraA = obtenerHorarioHoy(a)?.horario_clausura ?? '99:99'
                const clausuraB = obtenerHorarioHoy(b)?.horario_clausura ?? '99:99'
                return clausuraA.localeCompare(clausuraB)
            }
            return a.nombre.localeCompare(b.nombre, 'es')
        })

    return (
        <div className="cliente-exploracion">


            {filtrosAbiertos &&
                (tipoBusqueda === 'productos' ? (
                    <FiltrosProductos filtros={filtros} setFiltros={setFiltros} />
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
                ) : negociosFiltrados.length > 0 ? (
                    negociosFiltrados.map((negocio) => (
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
                ) : productosFiltrados.length > 0 ? (
                    productosFiltrados.map((producto) => (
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
