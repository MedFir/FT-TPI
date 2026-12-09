import './Negocio.css'
import ProductoVertical from '../../../../components/cliente/Producto/ProductoVertical/ProductoVertical.jsx'
import { obtenerProductos } from "../../../../services/productosService.js";
import { getNegocioById, negocioEstaAbierto } from '../../../../services/negociosService.js';
import { useParams } from 'wouter';
import { useState, useEffect } from 'react';

const DIAS_TABLA = [
    { codigo: 'L', nombre: 'Lunes' },
    { codigo: 'MA', nombre: 'Martes' },
    { codigo: 'MI', nombre: 'Miércoles' },
    { codigo: 'J', nombre: 'Jueves' },
    { codigo: 'V', nombre: 'Viernes' },
    { codigo: 'S', nombre: 'Sábado' },
    { codigo: 'D', nombre: 'Domingo' },
];

export default function Negocio() {
    const { id } = useParams();
    const [negocio, setNegocio] = useState(null);
    const [productos, setProductos] = useState([]);

    useEffect(() => {
        let activo = true;

        getNegocioById(id)
            .then((data) => {
                if (activo) setNegocio(data);
            })
            .catch((error) => {
                console.error("Error al cargar el negocio:", error);
                if (activo) setNegocio(null);
            });

        return () => {
            activo = false;
        };
    }, [id]);

    useEffect(() => {
        let activo = true;

        obtenerProductos(3)
            .then((data) => {
                if (activo) setProductos(data);
            })
            .catch((error) => {
                console.error("Error al cargar productos en Negocio:", error);
            });

        return () => {
            activo = false;
        };
    }, []);

    if (!negocio) {
        return (
            <div className='negocioCliente'>
                <div className="negocioNoEncontrado">
                    <p>Negocio no encontrado.</p>
                </div>
            </div>
        );
    }

    const ahora = new Date();
    const negocioAbierto = negocioEstaAbierto(negocio);

    const primerosProductos = productos
        .filter((p) => Number(p.negocio_id) === Number(negocio.id))
        .slice(0, 9);

    return (
        <div className='negocioCliente'>
            <div className='negocioCabezera'>
                <div className='negocioImagen'>
                    <img src={negocio.imagen_url} alt="imagen de negocio" />
                </div>
                <p className='negocioNombre'>{negocio.nombre}</p>
                {negocioAbierto ? (
                    <div className='negocioEstadoDeApertura'>
                        <div className='circuloVerde'></div>
                        <p className='negocioEstadoTextoAbierto'>Abierto</p>
                    </div>
                ) : (
                    <div className='negocioEstadoDeApertura'>
                        <div className='circuloRojo'></div>
                        <p className='negocioEstadoTextoCerrado'>Cerrado</p>
                    </div>
                )}
            </div>

            <div className='negocioCuerpo'>
                <p>{negocio.biografia}</p>
            </div>

            <div className='negocioHorarios'>
                <div className='negocioHorarios-Titulo'>
                    <p>Horarios de atencion</p>
                </div>
                <div className='negocioHorarios-tabla'>
                    {DIAS_TABLA.map((diaItem) => {
                        const horario = negocio.horarios?.find((h) => h.dia === diaItem.codigo);
                        const abiertoEseDia =
                            horario &&
                            Boolean(horario.activo) &&
                            horario.horario_apertura &&
                            horario.horario_clausura;

                        return (
                            <div key={diaItem.codigo}>
                                <div className='negocioHorarios-celdaTitulo'>
                                    <p>{diaItem.nombre}</p>
                                </div>
                                {abiertoEseDia ? (
                                    <div className='negocioHorarios-celdaHoras'>
                                        <p>{horario.horario_apertura.slice(0, 5)}</p>
                                        <p>a</p>
                                        <p>{horario.horario_clausura.slice(0, 5)}</p>
                                    </div>
                                ) : (
                                    <div className='negocioHorarios-celdaHoras negocioCeldaCerrado'>
                                        <p>Cerrado</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <h2>Productos destacados</h2>
            <div className='ProductosDestacados'>
                {primerosProductos.map((producto) => (
                    <ProductoVertical key={producto.id} producto={producto} />
                ))}
            </div>
        </div>
    );
    
}