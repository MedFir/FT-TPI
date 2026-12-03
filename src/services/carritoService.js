import { getNegocioById } from './negociosService.js'

const STORAGE_KEY = 'kekeya-carritos'
const EVENT_NAME = 'kekeya-carritos-actualizados'
const CARRITOS_DE_EJEMPLO = new Set(['grido-en-envio', 'freddo-local', 'kawasaki-local'])
export const ESTADOS_ENVIO = ['esperando_confirmacion', 'confirmado', 'en_camino', 'entregado']

function guardarCarritos(carritos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carritos))
    window.dispatchEvent(new Event(EVENT_NAME))
}

export function obtenerCarritos() {
    const guardados = localStorage.getItem(STORAGE_KEY)
    if (guardados === null) return []

    const carritos = JSON.parse(guardados)
    if (!Array.isArray(carritos)) {
        throw new Error('Los datos guardados de los carritos no son válidos.')
    }

    const carritosActualizados = carritos
        .filter((carrito) => !CARRITOS_DE_EJEMPLO.has(carrito.id))
        .map(({ precioEnvio, ...carrito }) => carrito)

    if (carritosActualizados.length !== carritos.length || carritos.some((carrito) => Object.hasOwn(carrito, 'precioEnvio'))) {
        guardarCarritos(carritosActualizados)
    }

    return carritosActualizados
}

export function suscribirCarritos(actualizar) {
    window.addEventListener(EVENT_NAME, actualizar)
    return () => window.removeEventListener(EVENT_NAME, actualizar)
}

export function obtenerCarrito(id) {
    return obtenerCarritos().find((carrito) => carrito.id === id) ?? null
}

export function obtenerCantidadArticulos(carrito) {
    return carrito.productos.reduce((total, producto) => total + producto.cantidad, 0)
}

export function obtenerSubtotal(carrito) {
    return carrito.productos.reduce((total, producto) => total + producto.precio * producto.cantidad, 0)
}

export function agregarProductoAlCarrito(producto) {
    const negocioId = Number(producto.negocio_id)
    if (producto.id === undefined || producto.id === null || !producto.nombre || !Number.isFinite(negocioId) || !Number.isFinite(Number(producto.precio))) {
        throw new Error('No se puede agregar un producto sin datos válidos.')
    }

    const carritos = obtenerCarritos()
    let carrito = carritos.find((item) => item.negocioId === negocioId && item.estado === 'local')
    if (!carrito) {
        carrito = {
            id: `local-${negocioId}-${Date.now()}`,
            negocioId,
            negocio: getNegocioById(negocioId)?.nombre ?? `Negocio ${negocioId}`,
            estado: 'local',
            productos: [],
        }
        carritos.push(carrito)
    }

    const itemExistente = carrito.productos.find((item) => String(item.id) === String(producto.id))
    if (itemExistente) {
        itemExistente.cantidad += 1
    } else {
        carrito.productos.push({
            id: String(producto.id),
            nombre: producto.nombre,
            imagen: producto.imagen_url || '/productos/hamburguesa.webp',
            precio: Number(producto.precio),
            cantidad: 1,
        })
    }

    guardarCarritos(carritos)
    return carrito.id
}

export function cambiarCantidadProducto(carritoId, productoId, cambio) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito) throw new Error('No se encontró el carrito.')

    const producto = carrito.productos.find((item) => String(item.id) === String(productoId))
    if (!producto) throw new Error('No se encontró el producto en el carrito.')
    producto.cantidad = Math.max(1, producto.cantidad + cambio)
    guardarCarritos(carritos)
}

export function eliminarProductoDelCarrito(carritoId, productoId) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito) throw new Error('No se encontró el carrito.')

    carrito.productos = carrito.productos.filter((item) => String(item.id) !== String(productoId))
    const carritosActualizados = carrito.productos.length > 0
        ? carritos
        : carritos.filter((item) => item.id !== carritoId)
    guardarCarritos(carritosActualizados)
}

export function eliminarCarrito(carritoId) {
    const carritos = obtenerCarritos()
    const carritosActualizados = carritos.filter((carrito) => carrito.id !== carritoId)
    if (carritosActualizados.length !== carritos.length) {
        guardarCarritos(carritosActualizados)
    }
}

export function simularPago(carritoId, tarjeta, direccion, forzarRechazo = false) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito || carrito.estado !== 'local') throw new Error('El carrito ya no está disponible para pagar.')
    if (!tarjeta || !direccion) throw new Error('Selecciona una tarjeta y una dirección para continuar.')

    carrito.metodoPago = {
        id: tarjeta.id,
        alias: tarjeta.alias,
        marca: tarjeta.marca,
        ultimos_digitos: tarjeta.ultimos_digitos,
    }
    carrito.direccion = direccion

    if (forzarRechazo) {
        carrito.estadoPago = 'rechazado'
        guardarCarritos(carritos)
        return false
    }

    carrito.estado = 'enviado'
    carrito.estadoPago = 'aprobado'
    carrito.estadoEnvio = ESTADOS_ENVIO[0]
    guardarCarritos(carritos)
    return true
}

export function avanzarEstadoEnvio(carritoId) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito || carrito.estado !== 'enviado') {
        throw new Error('No se encontró un pedido en proceso de envío.')
    }

    const estadoActual = carrito.estadoEnvio ?? ESTADOS_ENVIO[0]
    const indiceActual = ESTADOS_ENVIO.indexOf(estadoActual)
    if (indiceActual < 0) throw new Error(`Estado de envío desconocido: ${estadoActual}`)

    if (indiceActual < ESTADOS_ENVIO.length - 1) {
        carrito.estadoEnvio = ESTADOS_ENVIO[indiceActual + 1]
        guardarCarritos(carritos)
    }

    return carrito
}
