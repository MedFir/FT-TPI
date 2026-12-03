import './Body.css'
import { useState } from 'react'
import Home from '../Vistas/Home/Home.jsx'
import Exploracion from '../Vistas/Exploracion/Exploracion.jsx'
import Carrito from '../Vistas/Carrito/Carrito.jsx'
import ModalCarritos from '../../../components/cliente/carrito/ModalCarritos/ModalCarritos.jsx'
import PagoCarrito from '../../../components/cliente/carrito/PagoCarrito/PagoCarrito.jsx'
import PagoRechazado from '../../../components/cliente/carrito/PagoRechazado/PagoRechazado.jsx'
import CompraCompletada from '../../../components/cliente/carrito/CompraCompletada/CompraCompletada.jsx'
import SeguimientoCarrito from '../../../components/cliente/carrito/SeguimientoCarrito/SeguimientoCarrito.jsx'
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
    const [carritosAbiertos, setCarritosAbiertos] = useState(false)

    return (
        <main className="body-cliente">
            <Header />
            <Buscador
                filtrosAbiertos={filtrosAbiertos}
                onToggleFiltros={() => setFiltrosAbiertos((abiertos) => !abiertos)}
            />
            <Switch>
                <Route path="/" component={() => <Redirect to="/inicio" replace />} />
                <Route path="/inicio" component={Home} />
                <Route path="/exploracion">
                    {() => <Exploracion filtrosAbiertos={filtrosAbiertos} />}
                </Route>
                <Route path="/carrito/:id/seguimiento" component={SeguimientoCarrito} />
                <Route path="/carrito/:id/rechazado" component={PagoRechazado} />
                <Route path="/carrito/:id/completado" component={CompraCompletada} />
                <Route path="/carrito/:id/pago" component={PagoCarrito} />
                <Route path="/carrito/:id" component={Carrito} />
                <Route path="/carrito" component={Carrito} />
                <Route path="/pedidos" component={HistorialPedidos} />
                <Route path="/perfil" component={Perfil} />
                <Route path="/producto/:id" component={Producto} />
                <Route path="/negocio/:id" component={Negocio} />
                <Route>{() => <NotFound />}</Route>
            </Switch>
            {carritosAbiertos && <ModalCarritos onClose={() => setCarritosAbiertos(false)} />}
            <Navbar onCartClick={() => setCarritosAbiertos((abiertos) => !abiertos)} cartModalOpen={carritosAbiertos} />
        </main>
    )
}
