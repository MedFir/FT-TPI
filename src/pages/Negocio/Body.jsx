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

    useEffect(() => {
        if (!id) return
        getNegocioById(id)
            .then((data) => setNegocio(data))
            .catch(() => setNegocio(null))
    }, [id])

    return (
        <main className="body-panel">
            <Navbar
                nombreNegocio={negocio?.nombre || 'Negocio'}
                imagenNegocio={negocio?.imagen_url}
            />
            <Switch>
                <Route path="/" component={() => <Redirect to="/pedidos" replace />} />
                <Route path="/pedidos" component={AdministrarPedidos} />
                <Route path="/productos" component={AdministrarProductos} />
                <Route path="/historial-pedidos" component={HistorialPedidos} />
            </Switch>
        </main>
    )
}
