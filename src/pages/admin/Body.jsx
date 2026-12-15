import '../VistasCompartidas/Body.css'
import AdministrarClientes from './Vistas/AdministrarClientes/AdministrarClientes.jsx'
import AdministrarEmpleados from './Vistas/AdministrarEmpleados/AdministrarEmpleados.jsx'
import AdministrarVendedores from './Vistas/AdministrarVendedores/AdministrarVendedores.jsx'
import Categorias from './Vistas/Categorias/Categorias.jsx'
import Navbar from './Navbar.jsx'

import { Switch, Route, Redirect } from 'wouter'

export default function Body() {
    return (
        <main className="body-panel">
            <Navbar />
            <Switch>
                <Route path="/" component={() => <Redirect to="/clientes" replace />} />
                <Route path="/clientes" component={AdministrarClientes} />
                <Route path="/empleados" component={AdministrarEmpleados} />
                <Route path="/vendedores" component={AdministrarVendedores} />
                <Route path="/categorias" component={Categorias} />
            </Switch>
        </main>
    )
}
