import '../VistasCompartidas/Body.css'
import Negocios from './Vistas/Negocios/Negocios.jsx'
import Perfil from '../VistasCompartidas/Perfil/Perfil.jsx'
import Notificaciones from './Vistas/Notificaciones/Notificaciones.jsx'
import Navbar from './Navbar.jsx'
import { Switch, Route, Redirect } from 'wouter'

export default function Body() {
    return (
        <main className="body-panel">
            <Navbar />
            <Switch>
                <Route path="/" component={() => <Redirect to="/negocios" replace />} />
                <Route path="/negocios" component={Negocios} />
                <Route path="/notificaciones" component={Notificaciones} />
                <Route path="/perfil" component={Perfil} />
            </Switch>
        </main>
    )
}
