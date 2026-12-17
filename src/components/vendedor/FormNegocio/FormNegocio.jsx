import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'wouter'
import {
    actualizarNegocio,
    crearNegocio,
    eliminarNegocio,
    getNegocioById,
    guardarUbicacionNegocio,
    modificarHorariosNegocio,
} from '../../../services/negociosService'
import './FormNegocio.css'

const DIAS_SEMANA = ['D', 'L', 'MA', 'MI', 'J', 'V', 'S']

function formatearHoraInput(hora) {
    if (!hora) return '09:00'
    return String(hora).slice(0, 5)
}

export default function FormNegocio({ negocioInicial = null, onCancelar, onGuardar }) {
    const [, setLocation] = useLocation()
    const params = useParams()
    const negocioIdRuta = params?.id ? Number(params.id) : null
    const esEdicion = Boolean(negocioInicial?.id || negocioIdRuta)

    const [negocioActual, setNegocioActual] = useState(negocioInicial)
    const [ubicacionId, setUbicacionId] = useState(null)
    const [cargando, setCargando] = useState(Boolean(negocioIdRuta && !negocioInicial))

    const [numero, setNumero] = useState(negocioInicial?.numero_contacto ?? '')
    const [nombreDireccion, setNombreDireccion] = useState('')
    const [provincia, setProvincia] = useState('')
    const [ciudad, setCiudad] = useState('')
    const [calle, setCalle] = useState('')
    const [numeroCalle, setNumeroCalle] = useState('')
    const [barrio, setBarrio] = useState('')
    const [piso, setPiso] = useState('')
    const [depto, setDepto] = useState('')
    const [referencia, setReferencia] = useState('')
    const [horaApertura, setHoraApertura] = useState('13:00')
    const [horaClausura, setHoraClausura] = useState('22:00')
    const [diasActivos, setDiasActivos] = useState(['L', 'MA', 'MI', 'J', 'V'])
    const [horariosModificados, setHorariosModificados] = useState(false)
    const [nombre, setNombre] = useState(negocioInicial?.nombre ?? '')
    const [biografia, setBiografia] = useState(negocioInicial?.biografia ?? '')
    const [imagenArchivo, setImagenArchivo] = useState(null)
    const [imagenPreview, setImagenPreview] = useState(negocioInicial?.imagen_url ?? '')

    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')
    const [mostrarModalBorrar, setMostrarModalBorrar] = useState(false)
    const [textoConfirmacion, setTextoConfirmacion] = useState('')

    const PALABRA_CONFIRMACION = 'ELIMINAR'

    useEffect(() => {
        if (!negocioIdRuta || negocioInicial) return
        let activo = true

        async function cargarNegocio() {
            try {
                setCargando(true)
                const negocio = await getNegocioById(negocioIdRuta)

                if (!activo) return

                setNegocioActual(negocio)
                setNumero(negocio.numero_contacto ?? '')
                setNombre(negocio.nombre ?? '')
                setBiografia(negocio.biografia ?? '')
                setImagenPreview(negocio.imagen_url ?? '')

                const ubicacion = negocio.ubicacion

                if (ubicacion) {
                    setUbicacionId(ubicacion.id ?? null)
                    setNombreDireccion(ubicacion.nombre_direccion ?? '')
                    setProvincia(ubicacion.provincia ?? '')
                    setCiudad(ubicacion.ciudad ?? '')
                    setCalle(ubicacion.calle ?? '')
                    setNumeroCalle(ubicacion.numero ?? '')
                    setBarrio(ubicacion.barrio ?? '')
                    setPiso(ubicacion.piso ?? '')
                    setDepto(ubicacion.depto ?? '')
                    setReferencia(ubicacion.referencia ?? '')
                }

                const horariosActivos = (negocio.horarios ?? []).filter((h) => h.activo)
                setDiasActivos(horariosActivos.map((h) => h.dia))
                const horarioReferencia = horariosActivos[0] ?? negocio.horarios?.[0]
                if (horarioReferencia) {
                    setHoraApertura(formatearHoraInput(horarioReferencia.horario_apertura))
                    setHoraClausura(formatearHoraInput(horarioReferencia.horario_clausura))
                }
                setHorariosModificados(false)
            } catch (err) {
                if (activo) {
                    setError('No se pudo cargar la información del negocio.')
                }
            } finally {
                if (activo) {
                    setCargando(false)
                }
            }
        }

        cargarNegocio()
        return () => {
            activo = false
        }
    }, [negocioIdRuta, negocioInicial])

    const construirHorariosPayload = () => {
        return DIAS_SEMANA.map((dia) => {
            const estaActivo = diasActivos.includes(dia)
            return {
                dia: dia,
                activo: estaActivo,
                horario_apertura: horaApertura,
                horario_clausura: horaClausura,
            }
        })
    }

    const toggleDia = (clave) => {
        setHorariosModificados(true)
        setDiasActivos((prev) =>
            prev.includes(clave) ? prev.filter((d) => d !== clave) : [...prev, clave]
        )
    }

    const handleImagenChange = (event) => {
        const archivo = event.target.files?.[0]
        if (!archivo) return
        setImagenArchivo(archivo)
        setImagenPreview(URL.createObjectURL(archivo))
    }

    const volverALista = () => {
        if (onCancelar) {
            onCancelar()
        } else {
            setLocation('/negocios')
        }
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setEnviando(true)

        try {
            const formData = new FormData()

            formData.append('nombre', nombre.trim())
            formData.append('numero_contacto', numero.trim())
            formData.append('biografia', biografia.trim())

            formData.append('nombre_direccion', nombreDireccion.trim())
            formData.append('provincia', provincia.trim())
            formData.append('ciudad', ciudad.trim())
            formData.append('calle', calle.trim())
            formData.append('numero', numeroCalle.trim())
            formData.append('barrio', barrio.trim())
            formData.append('piso', piso.trim())
            formData.append('num_dpto', depto.trim())
            formData.append('referencia', referencia.trim())

            const idObjetivo = negocioActual?.id ?? negocioIdRuta
            const estaEditando = Boolean(idObjetivo)
            const horariosPayload = construirHorariosPayload()

            if (!estaEditando) {
                formData.append('horarios', JSON.stringify(horariosPayload))
            }

            if (imagenArchivo) formData.append('imagen', imagenArchivo)

            const resp = estaEditando
                ? await actualizarNegocio(idObjetivo, formData)
                : await crearNegocio(formData)

            const negocioIdFinal = idObjetivo ?? resp?.id
            if (estaEditando && negocioIdFinal) {
                const tareas = []

                if (horariosModificados) {
                    tareas.push(modificarHorariosNegocio(negocioIdFinal, horariosPayload))
                }

                const tieneUbicacion =
                    nombreDireccion.trim() ||
                    provincia.trim() ||
                    ciudad.trim() ||
                    calle.trim() ||
                    numeroCalle.trim()

                if (tieneUbicacion) {
                    tareas.push(
                        guardarUbicacionNegocio(negocioIdFinal, ubicacionId, {
                            nombre_direccion:
                                nombreDireccion.trim() || nombre.trim() || 'Sucursal principal',
                            provincia: provincia.trim(),
                            ciudad: ciudad.trim(),
                            calle: calle.trim(),
                            numero: numeroCalle.trim(),
                            barrio: barrio.trim() || null,
                            piso: piso.trim() || null,
                            num_dpto: depto.trim() || null,
                            referencia: referencia.trim() || null,
                        })
                    )
                }

                if (tareas.length > 0) {
                    await Promise.all(tareas)
                }
            }

            if (onGuardar) onGuardar(resp)
            volverALista()
        } catch (err) {
            setError(
                err?.response?.data?.error ||
                err.message ||
                'No se pudieron guardar los cambios del negocio.'
            )
        } finally {
            setEnviando(false)
        }
    }

    const handleConfirmarBorrar = async () => {
        const idObjetivo = negocioActual?.id ?? negocioIdRuta
        if (!idObjetivo || textoConfirmacion !== PALABRA_CONFIRMACION) return

        try {
            setEnviando(true)
            await eliminarNegocio(idObjetivo)
            volverALista()
        } catch (err) {
            setError(err?.response?.data?.error || 'No se pudo borrar el negocio.')
            setEnviando(false)
            setMostrarModalBorrar(false)
        }
    }

    if (cargando) {
        return (
            <section className="form-negocio">
                <p className="form-negocio__estado">Cargando negocio...</p>
            </section>
        )
    }

    return (
        <section className="form-negocio">
            <form className="form-negocio__contenedor" onSubmit={handleSubmit}>
                <label className="form-negocio__avatar" title="Cambiar imagen del local">
                    <input
                        type="file"
                        accept="image/*"
                        className="form-negocio__avatar-input"
                        onChange={handleImagenChange}
                    />
                    {imagenPreview ? (
                        <img
                            src={imagenPreview}
                            alt={nombre || 'Logo del negocio'}
                            className="form-negocio__avatar-img"
                        />
                    ) : (
                        <img
                            src="/NavbarPanel/locales.png"
                            alt=""
                            className="form-negocio__avatar-icono"
                            aria-hidden="true"
                        />
                    )}
                    <span className="form-negocio__avatar-editar" aria-hidden="true">
                        <img src="/iconos/editar.png" alt="" />
                    </span>
                </label>

                <div className="form-negocio__fila">
                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-numero">
                            Numero:
                        </label>
                        <input
                            id="negocio-numero"
                            type="text"
                            className="form-negocio__input"
                            placeholder="ej: +54 9 11 1234 5678"
                            value={numero}
                            maxLength={20}
                            onChange={(e) => setNumero(e.target.value.replace(/[^0-9+\-\s]/g, ''))}
                            required
                        />
                    </div>

                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-nombre-direccion">
                            Nombre de dirección:
                        </label>
                        <input
                            id="negocio-nombre-direccion"
                            type="text"
                            className="form-negocio__input"
                            placeholder="ej: Sucursal Centro"
                            value={nombreDireccion}
                            maxLength={20}
                            onChange={(e) => setNombreDireccion(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="form-negocio__fila">
                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-provincia">
                            Provincia:
                        </label>
                        <input
                            id="negocio-provincia"
                            type="text"
                            className="form-negocio__input"
                            placeholder="ej: Buenos Aires"
                            value={provincia}
                            maxLength={35}
                            onChange={(e) => setProvincia(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-ciudad">
                            Ciudad:
                        </label>
                        <input
                            id="negocio-ciudad"
                            type="text"
                            className="form-negocio__input"
                            placeholder="ej: La Plata"
                            value={ciudad}
                            maxLength={35}
                            onChange={(e) => setCiudad(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="form-negocio__fila">
                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-calle">
                            Calle:
                        </label>
                        <input
                            id="negocio-calle"
                            type="text"
                            className="form-negocio__input"
                            placeholder="ej: Av. Principal"
                            value={calle}
                            maxLength={20}
                            onChange={(e) => setCalle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-numero-calle">
                            Altura / Número:
                        </label>
                        <input
                            id="negocio-numero-calle"
                            type="text"
                            className="form-negocio__input"
                            placeholder="ej: 123"
                            value={numeroCalle}
                            maxLength={10}
                            onChange={(e) => setNumeroCalle(e.target.value.replace(/\D/g, ''))}
                            required
                        />
                    </div>
                </div>

                <div className="form-negocio__fila">
                    <div className="form-negocio__campo">
                        <label className="form-negocio__label" htmlFor="negocio-barrio">
                            Barrio (opcional):
                        </label>
                        <input
                            id="negocio-barrio"
                            type="text"
                            className="form-negocio__input form-negocio__input--opcional"
                            placeholder="ej: Centro"
                            value={barrio}
                            maxLength={20}
                            onChange={(e) => setBarrio(e.target.value)}
                        />
                    </div>

                    <div className="form-negocio__fila">
                        <div className="form-negocio__campo">
                            <label className="form-negocio__label" htmlFor="negocio-piso">
                                Piso (opcional):
                            </label>
                            <input
                                id="negocio-piso"
                                type="text"
                                className="form-negocio__input form-negocio__input--opcional"
                                placeholder="ej: 1"
                                value={piso}
                                maxLength={5}
                                onChange={(e) => setPiso(e.target.value.replace(/\D/g, ''))}
                            />
                        </div>

                        <div className="form-negocio__campo">
                            <label className="form-negocio__label" htmlFor="negocio-depto">
                                Depto (opcional):
                            </label>
                            <input
                                id="negocio-depto"
                                type="text"
                                className="form-negocio__input form-negocio__input--opcional"
                                placeholder="ej: A"
                                value={depto}
                                maxLength={5}
                                onChange={(e) => setDepto(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                            />
                        </div>
                    </div>
                </div>

                <div className="form-negocio__campo">
                    <label className="form-negocio__label" htmlFor="negocio-referencia">
                        Referencia (opcional):
                    </label>
                    <input
                        id="negocio-referencia"
                        type="text"
                        className="form-negocio__input form-negocio__input--opcional"
                        placeholder="ej: Frente a la plaza"
                        value={referencia}
                        maxLength={120}
                        onChange={(e) => setReferencia(e.target.value)}
                    />
                </div>

                <div className="form-negocio__fila">
                    <div className="form-negocio__campo">
                        <span className="form-negocio__label">Horarios:</span>
                        <div className="form-negocio__horarios">
                            <input
                                type="time"
                                className="form-negocio__hora-input"
                                value={horaApertura}
                                onChange={(e) => {
                                    setHorariosModificados(true)
                                    setHoraApertura(e.target.value)
                                }}
                            />
                            <span className="form-negocio__hora-guion">-</span>
                            <input
                                type="time"
                                className="form-negocio__hora-input"
                                value={horaClausura}
                                onChange={(e) => {
                                    setHorariosModificados(true)
                                    setHoraClausura(e.target.value)
                                }}
                            />
                        </div>
                    </div>

                    <div className="form-negocio__campo">
                        <span className="form-negocio__label">Dias:</span>
                        <div className="form-negocio__dias">
                            {DIAS_SEMANA.map((dia) => {
                                const activo = diasActivos.includes(dia)
                                return (
                                    <button
                                        key={dia}
                                        type="button"
                                        className={`form-negocio__dia ${activo ? 'form-negocio__dia--activo' : ''
                                            }`}
                                        onClick={() => toggleDia(dia)}
                                    >
                                        {dia}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>

                <div className="form-negocio__campo">
                    <label className="form-negocio__label" htmlFor="negocio-nombre">
                        Nombre del negocio
                    </label>
                    <input
                        id="negocio-nombre"
                        type="text"
                        className="form-negocio__input"
                        placeholder="ej: Mi Negocio"
                        value={nombre}
                        maxLength={15}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                    />
                </div>

                <div className="form-negocio__campo">
                    <label className="form-negocio__label" htmlFor="negocio-biografia">
                        Biografia:
                    </label>
                    <input
                        id="negocio-biografia"
                        type="text"
                        className="form-negocio__input"
                        placeholder="ej: Comida casera y envíos a domicilio"
                        value={biografia}
                        maxLength={300}
                        onChange={(e) => setBiografia(e.target.value)}
                        required
                    />
                </div>

                {error && <p className="form-negocio__error">{error}</p>}

                <div className="form-negocio__acciones">
                    <button
                        type="submit"
                        className="form-negocio__confirmar"
                        disabled={enviando}
                    >
                        {enviando
                            ? 'Guardando...'
                            : esEdicion
                                ? 'Confirmar cambios'
                                : 'Crear negocio'}
                    </button>
                </div>

                {esEdicion && (
                    <button
                        type="button"
                        className="form-negocio__borrar"
                        onClick={() => {
                            setTextoConfirmacion('')
                            setMostrarModalBorrar(true)
                        }}
                        disabled={enviando}
                    >
                        Borrar negocio y todos sus productos
                    </button>
                )}
            </form>

            {mostrarModalBorrar && (
                <div className="form-negocio__modal-fondo" role="dialog" aria-modal="true">
                    <div className="form-negocio__modal">
                        <h3 className="form-negocio__modal-titulo">¿Borrar negocio?</h3>
                        <p className="form-negocio__modal-texto">
                            Esta acción eliminará el negocio y todos sus productos. Para confirmar,
                            escribí la palabra <strong>{PALABRA_CONFIRMACION}</strong>:
                        </p>
                        <input
                            type="text"
                            className="form-negocio__modal-input"
                            placeholder={PALABRA_CONFIRMACION}
                            value={textoConfirmacion}
                            onChange={(e) => setTextoConfirmacion(e.target.value)}
                            autoFocus
                        />
                        <div className="form-negocio__modal-acciones">
                            <button
                                type="button"
                                className="form-negocio__modal-cancelar"
                                onClick={() => setMostrarModalBorrar(false)}
                                disabled={enviando}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="form-negocio__modal-confirmar"
                                onClick={handleConfirmarBorrar}
                                disabled={enviando || textoConfirmacion !== PALABRA_CONFIRMACION}
                            >
                                {enviando ? 'Borrando...' : 'Borrar definitivamente'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}