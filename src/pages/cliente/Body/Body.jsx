import './Body.css'
import { useState } from 'react'
import Home from '../Vistas/Home/Home.jsx'
import Exploracion from '../Vistas/Exploracion/Exploracion.jsx'
import Carrito from '../Vistas/Carrito/Carrito.jsx'
import ProcesoPago from '../../../components/cliente/carrito/ProcesoPago/ProcesoPago.jsx'
import ProcesoEnvio from '../../../components/cliente/carrito/ProcesoEnvio/ProcesoEnvio.jsx'
import HistorialPedidos from '../Vistas/HistorialPedidos/HistorialPedidos.jsx'
import Perfil from '../Vistas/Perfil/Perfil.jsx'

import Producto from '../Vistas/Producto/Producto.jsx'
import Negocio from '../Vistas/Negocio/Negocio.jsx'

import Buscador from '../Buscador/Buscador.jsx'
import Header from '../Header/Header.jsx'
import Navbar from '../Navbar/Navbar.jsx'
import NotFound from '../../../components/NotFound/NotFound.jsx'

import { Switch, Route, Redirect } from 'wouter'

export default function Body() {
    /* Esto es para decirle al componente Exploracion, que se a tocado el boton para mostrar filtros */
    const [filtrosAbiertos, setFiltrosAbiertos] = useState(false)
    const [busqueda, setBusqueda] = useState('')

    return (
        <div className="body-cliente">
            <Header />
            <Buscador
                busqueda={busqueda}
                setBusqueda={setBusqueda}
                onToggleFiltros={() => setFiltrosAbiertos((abiertos) => !abiertos)}
            />
            <Switch>
                <Route path="/" component={() => <Redirect to="/inicio" replace />} />
                <Route path="/inicio" component={Home} />
                <Route path="/exploracion">
                    {() => (
                        <Exploracion
                            filtrosAbiertos={filtrosAbiertos}
                            busqueda={busqueda}
                        />
                    )}
                </Route>
                <Route path="/carrito/:id/envio" component={ProcesoEnvio} />
                <Route path="/carrito/:id/pago" component={ProcesoPago} />
                <Route path="/carrito" component={Carrito} />
                <Route path="/pedidos" component={HistorialPedidos} />
                <Route path="/perfil" component={Perfil} />
                <Route path="/producto/:id" component={Producto} />
                <Route path="/negocio/:id" component={Negocio} />
                <Route>{() => <NotFound />}</Route>
            </Switch>
            <Navbar />
        </div>
    )
}
