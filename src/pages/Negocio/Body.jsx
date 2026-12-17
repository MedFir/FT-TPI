import '../VistasCompartidas/Body.css'
import { useEffect, useState } from 'react'
import AdministrarPedidos from './Vistas/AdministrarPedidos/AdministrarPedidos.jsx'
import AdministrarProductos from './Vistas/AdministrarProductos/AdministrarProductos.jsx'
import HistorialPedidos from './Vistas/HistorialPedidos/HistorialPedidos.jsx'
import Navbar from './Navbar.jsx'
import { Switch, Route, Redirect, useParams } from 'wouter'
import { getNegocioById } from '../../services/negociosService.js'

export default function Body() {
    const { id } = useParams()
    const [negocio, setNegocio] = useState(null)
    const [cargandoNegocio, setCargandoNegocio] = useState(Boolean(id))

    useEffect(() => {
        if (!id) {
            setCargandoNegocio(false)
            return
        }
        setCargandoNegocio(true)
        getNegocioById(id)
            .then((data) => setNegocio(data))
            .catch(() => setNegocio(null))
            .finally(() => setCargandoNegocio(false))
    }, [id])

    return (
        <div className="body-panel">
            <Navbar
                nombreNegocio={negocio?.nombre || 'Negocio'}
                imagenNegocio={negocio?.imagen_url}
                cargando={cargandoNegocio}
            />
            <Switch>
                <Route path="/" component={() => <Redirect to="/pedidos" replace />} />
                <Route path="/pedidos">
                    {() => <AdministrarPedidos negocioId={id} />}
                </Route>
                <Route path="/productos">
                    {() => <AdministrarProductos negocioId={id} />}
                </Route>
                <Route path="/historial-pedidos">
                    {() => <HistorialPedidos negocioId={id} />}
                </Route>
            </Switch>
        </div>
    )
}
