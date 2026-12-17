import './Negocio.css'
import ProductoVertical from '../../../../components/cliente/Producto/ProductoVertical/ProductoVertical.jsx'
import { obtenerProductosPorNegocio } from "../../../../services/productosService.js";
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
    const [cargando, setCargando] = useState(true);
    const [ubicacion, setUbicacion] = useState(null);
    const [productos, setProductos] = useState([]);

    useEffect(() => {
        let activo = true;
        setCargando(true);

        //Ejecutola obtención del negocio
        getNegocioById(id)
            .then((negocio) => {
                if (activo) {
                    setNegocio({
                        id: negocio.id,
                        nombre: negocio.nombre,
                        imagen_url: negocio.imagen_url,
                        numero_contacto: negocio.numero_contacto,
                        biografia: negocio.biografia,
                        user_vendedor: negocio.user_vendedor,
                        created_at: negocio.created_at,
                        eliminado: negocio.eliminado,
                        horarios: negocio.horarios
                    });
                    setUbicacion(negocio.ubicacion ?? null);
                }
            })
            .catch((error) => {
                console.error("Error al cargar el negocio:", error);
                if (activo) setNegocio(null);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => {
            activo = false;
        };
    }, [id]);

    useEffect(() => {
        let activo = true;

        obtenerProductosPorNegocio(id)
            .then((data) => {
                if (activo) setProductos(data);
            })
            .catch((error) => {
                console.error("Error al cargar productos en Negocio:", error);
            });

        return () => {
            activo = false;
        };
    }, [id]);

    if (cargando) {
        return (
            <div className='negocioCliente'>
                <div className="negocioNoEncontrado">
                    <p>Cargando negocio...</p>
                </div>
            </div>
        );
    }

    if (!negocio) {
        return (
            <div className='negocioCliente'>
                <div className="negocioNoEncontrado">
                    <p>Negocio no encontrado.</p>
                </div>
            </div>
        );
    }

    const negocioAbierto = negocioEstaAbierto(negocio);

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

            {(negocio.numero_contacto || ubicacion) && (
                <div className='negocioInfoExtra'>
                    {negocio.numero_contacto && (
                        <p className='negocioInfoItem'>
                            <strong>Teléfono:</strong> {negocio.numero_contacto}
                        </p>
                    )}
                    {ubicacion && (
                        <p className='negocioInfoItem'>
                            <strong>Dirección:</strong>{' '}
                            {[
                                `${ubicacion.calle} ${ubicacion.numero}`,
                                ubicacion.piso ? `Piso ${ubicacion.piso}` : null,
                                ubicacion.depto ? `Depto ${ubicacion.depto}` : null,
                                ubicacion.barrio ? `Barrio ${ubicacion.barrio}` : null,
                                ubicacion.ciudad,
                                ubicacion.provincia,
                            ]
                                .filter(Boolean)
                                .join(', ')}
                            {ubicacion.referencia ? ` (${ubicacion.referencia})` : ''}
                        </p>
                    )}
                </div>
            )}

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

            <h2>Productos de {negocio.nombre}</h2>
            {productos.length === 0 ? (
                <p>Este negocio todavía no tiene productos disponibles.</p>
            ) : (
                <div className='ProductosDestacados'>
                    {productos.map((producto) => (
                        <ProductoVertical key={producto.id} producto={producto} />
                    ))}
                </div>
            )}
        </div>
    );

}