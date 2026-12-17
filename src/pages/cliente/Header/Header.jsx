import './Header.css'
import { Link } from 'wouter'
import DireccionHeader from '../../../components/cliente/Header/Direccion/DireccionHeader.jsx'

export default function Header() {
    return (
        <div className="cliente-header">
            <Link href="/inicio" className="cliente-header-marca">
                <span className="cliente-header-nombre">KeKeYa!</span>
                <span className="cliente-header-eslogan">COMIDA A CASA</span>
            </Link>
            <DireccionHeader />
        </div>
    )
}
