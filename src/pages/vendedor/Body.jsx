import '../VistasCompartidas/Body.css'
import AdministrarEmpleados from './Vistas/AdministrarEmpleados/AdministrarEmpleados.jsx'
import AdministrarNegocios from './Vistas/AdministrarNegocios/AdministrarNegocios.jsx'
import FormNegocio from '../../components/vendedor/FormNegocio/FormNegocio.jsx'
import Perfil from '../VistasCompartidas/Perfil/Perfil.jsx'
import Navbar from './Navbar.jsx'
import { Switch, Route, Redirect } from 'wouter'

export default function Body() {
    return (
        <main className="body-panel">
            <Navbar />
            <Switch>
                <Route path="/" component={() => <Redirect to="/negocios" replace />} />
                <Route path="/negocios" component={AdministrarNegocios} />
                <Route path="/negocios/nuevo" component={FormNegocio} />
                <Route path="/negocios/:id/editar" component={FormNegocio} />
                <Route path="/empleados" component={AdministrarEmpleados} />
                <Route path="/perfil" component={Perfil} />
            </Switch>
        </main>
    )
}
