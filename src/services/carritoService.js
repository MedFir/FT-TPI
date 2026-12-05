import { getNegocioById } from './negociosService.js'

//FUNCIONES DE ADMINISTRACION DEL CARRITO EN EL LOCALSTORAGE:

// Guardar carritos y sus productos en localStorage y renderizarlos en pantalla
function guardarCarritos(carritos) {
    localStorage.setItem('kekeya-carritos', JSON.stringify(carritos))
    // Esto actualiza componentes en pantalla
    window.dispatchEvent(new Event('kekeya-carritos-actualizados'))
}
// Escuchador para cuando cambien los carritos y así se actualicen
export function suscribirCarritos(actualizar) {
    window.addEventListener('kekeya-carritos-actualizados', actualizar)
    return () => window.removeEventListener('kekeya-carritos-actualizados', actualizar)
}
// Saca los carritos del localStorage
export function obtenerCarritos() {
    const guardados = localStorage.getItem('kekeya-carritos')
    if (guardados === null) return []

    const carritos = JSON.parse(guardados)
    if (!Array.isArray(carritos)) {
        throw new Error('Los datos guardados de los carritos no son válidos.')
    }

    return carritos
}
// Obtiene un carrito por ID
export function obtenerCarrito(id) {
    return obtenerCarritos().find((carrito) => carrito.id === id) ?? null
}
// Obtiene la cantidad total de productos de un carrito
export function obtenerCantidadArticulos(carrito) {
    return carrito.productos.reduce((total, producto) => total + producto.cantidad, 0)
}
// Obtiene el precio subtotal de un carrito
export function obtenerSubtotal(carrito) {
    return carrito.productos.reduce((total, producto) => total + producto.precio * producto.cantidad, 0)
}
// Agrega un producto al carrito correspondiente al negocio
export function agregarProductoAlCarrito(producto) {
    const negocioId = Number(producto.negocio_id)
    if (
        producto.id === undefined ||
        producto.id === null ||
        !producto.nombre ||
        !Number.isFinite(negocioId) ||
        !Number.isFinite(Number(producto.precio))
    ) {
        console.error('No se puede agregar un producto sin datos válidos.')
        return null
    }

    const carritos = obtenerCarritos()
    // Si no existe un carrito del negocio del producto entrante, se crea uno nuevo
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

    // Si ya se agregó el producto se suma su cantidad; si no, se agrega el primero
    const itemExistente = carrito.productos.find((item) => String(item.id) === String(producto.id))
    if (itemExistente) {
        itemExistente.cantidad += 1
    } else {
        carrito.productos.push({
            id: String(producto.id),
            nombre: producto.nombre,
            imagen: producto.imagen_url,
            precio: Number(producto.precio),
            cantidad: 1,
        })
    }

    guardarCarritos(carritos)
    return carrito.id
}
//restar o sumar producto del carrito
export function cambiarCantidadProducto(carritoId, productoId, cambio) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito) {
        console.error('No se encontró el carrito.')
        return
    }
    const producto = carrito.productos.find((item) => String(item.id) === String(productoId))
    if (!producto) {
        console.error('No se encontró el producto en el carrito.')
        return
    }

    //Si le envio -1 resta si le envio +1 suma, estos valores se envian dependiendo que boton apretaste.
    producto.cantidad = Math.max(1, producto.cantidad + cambio)
    guardarCarritos(carritos)
}
//eliminar todas las unidades del mismo producto
export function eliminarProductoDelCarrito(carritoId, productoId) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)

    if (!carrito) {
        console.error('No se encontró el carrito.')
        return
    }

    carrito.productos = carrito.productos.filter((item) => String(item.id) !== String(productoId))
    const carritosActualizados = carrito.productos.length > 0
        ? carritos
        : carritos.filter((item) => item.id !== carritoId)
    guardarCarritos(carritosActualizados)
}
//elimina el carrito cuando se completa el pago
export function eliminarCarrito(carritoId) {
    const carritos = obtenerCarritos()
    const carritosActualizados = carritos.filter((carrito) => carrito.id !== carritoId)
    if (carritosActualizados.length !== carritos.length) {
        guardarCarritos(carritosActualizados)
    }
}




//PROCESO DE COMPRA DE CARRITO: (hardcodeado/simulado)

export const ESTADOS_ENVIO = ['esperando_confirmacion', 'confirmado', 'en_camino', 'entregado']
//Avanza el estado del pedido despues del pago. Si no se inicio, se inicia
export function avanzarEstadoEnvio(carritoId) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito || carrito.estado !== 'enviado') {
        console.error('No se encontró un pedido en proceso de envío.')
        return null
    }
    //Obtengo el estado del envio, si no existe se inicia
    const estadoActual = carrito.estadoEnvio ?? ESTADOS_ENVIO[0]
    //Obtengo el indice del estado (0,1,2,3)
    const indiceActual = ESTADOS_ENVIO.indexOf(estadoActual)


    if (indiceActual < 0) {
        console.error(`Estado de envío desconocido: ${estadoActual}`)
        return null
    }
    if (indiceActual < ESTADOS_ENVIO.length - 1) {
        carrito.estadoEnvio = ESTADOS_ENVIO[indiceActual + 1]
        guardarCarritos(carritos)
    }

    return carrito
}
//Simulacion del pago
export function simularPago(carritoId, tarjeta, direccion) {
    const carritos = obtenerCarritos()
    const carrito = carritos.find((item) => item.id === carritoId)
    if (!carrito || carrito.estado !== 'local') {
        console.error('El carrito ya no está disponible para pagar.')
        return false
    }
    if (!tarjeta || !direccion) {
        console.error('Selecciona un método de pago y una dirección para continuar.')
        return false
    }

    carrito.metodoPago = String(tarjeta.id) === 'efectivo'
        ? { id: 'efectivo', alias: 'Efectivo' }
        : {
            id: tarjeta.id,
            alias: tarjeta.alias,
            marca: tarjeta.marca,
            ultimos_digitos: tarjeta.ultimos_digitos,
        }
    carrito.direccion = direccion

    carrito.estado = 'enviado'
    carrito.estadoPago = 'aprobado'
    carrito.estadoEnvio = ESTADOS_ENVIO[0]
    guardarCarritos(carritos)
    return true
}