import { Redirect, Route, Router, Switch } from 'wouter'
import './App.css'
import BodyEmpleado from './pages/empleado/Body.jsx'
import BodyAdmin from './pages/admin/Body.jsx'
import BodyCliente from './pages/cliente/Body/Body.jsx'
import BodyVendedor from './pages/vendedor/Body.jsx'
import BodyNegocio from './pages/Negocio/Body.jsx'
import IniciarSesion from './pages/IniciarSesion/IniciarSesion.jsx'
import Registro from './pages/Registro/Registro.jsx'
import RegistroMiembrosComerciales from './pages/RegistroMiembrosComerciales/RegistroMiembrosComerciales.jsx'
import NotFound from './components/NotFound/NotFound.jsx'
import { obtenerUsuarioActual } from './services/authService'

const RUTAS_POR_ROL = {
  1: '/administrador',
  2: '/vendedor',
  3: '/empleado',
  4: '/cliente/inicio'
}

function RedireccionInicial () {
  const usuario = obtenerUsuarioActual()
  if (!usuario) {
    return <Redirect to="/iniciar-sesion" replace />
  }

  const rolId = Number(usuario.rol_id ?? usuario.id_rol)
  const ruta = RUTAS_POR_ROL[rolId] || '/cliente/inicio'
  return <Redirect to={ruta} replace />
}

function RutaProtegida ({ Component }) {
  const usuario = obtenerUsuarioActual()
  if (!usuario) {
    return <Redirect to="~/iniciar-sesion" replace />
  }

  return <Component />
}

export default function App () {
  return (
    <Router>
      <Switch>
        <Route path="/" component={RedireccionInicial} />
        <Route path="/iniciar-sesion" component={IniciarSesion} />
        <Route path="/registro" component={Registro} />
        <Route path="/registro-miembros-comerciales" component={RegistroMiembrosComerciales} />
        <Route path="/cliente" nest component={BodyCliente} />
        <Route path="/vendedor" nest>{() => <RutaProtegida Component={BodyVendedor} />}</Route>
        <Route path="/empleado" nest>{() => <RutaProtegida Component={BodyEmpleado} />}</Route>
        <Route path="/administrador" nest>{() => <RutaProtegida Component={BodyAdmin} />}</Route>
        <Route path="/negocio/:id" nest>{() => <RutaProtegida Component={BodyNegocio} />}</Route>
        <Route component={NotFound} />
      </Switch>
    </Router>
  )
}
