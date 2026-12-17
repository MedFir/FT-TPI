import { API_URL, getAuthHeaders } from './api.js'

// ==================== FUNCIONES PARA EL CLIENTE ====================

// Crea un nuevo pedido para un negocio con los productos del carrito
export async function crearPedido(negocioId, productos) {
    const res = await fetch(`${API_URL}/pedidos`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders(),
        },
        body: JSON.stringify({
            negocio_id: Number(negocioId),
            productos: productos.map((p) => ({
                producto_id: Number(p.id ?? p.producto_id),
                cantidad: Number(p.cantidad),
            })),
        }),
    })
    const data = await res.json()
    if (!res.ok) {
        console.error(data.error || 'Error al crear el pedido')
        return null
    }
    return data
}

// Obtiene un pedido por su ID para consultar su estado actual
export async function obtenerPedidoPorId(pedidoId) {
    const res = await fetch(`${API_URL}/pedidos/${pedidoId}`, {
        headers: {
            ...getAuthHeaders(),
        },
    })
    const data = await res.json()
    if (!res.ok) {
        console.error(data.error || 'Error al obtener el pedido')
        return null
    }
    return data
}

// Obtiene el historial de pedidos del cliente autenticado
export async function obtenerMisPedidos() {
    const res = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
        headers: {
            ...getAuthHeaders(),
        },
    })
    const data = await res.json()
    if (!res.ok) {
        console.error(data.error || 'Error al obtener tus pedidos')
        return []
    }
    return data
}

// ==================== FUNCIONES PARA NEGOCIO / OTROS ROLES ====================

// Obtiene los pedidos paginados de un negocio con sus detalles
export async function obtenerPedidosNegocio(negocioId, pagina = 1, limit = 50) {
    const params = new URLSearchParams({
        negocio_id: String(negocioId),
        pagina: String(pagina),
        limit: String(limit),
    })
    const res = await fetch(`${API_URL}/pedidos/paginar?${params.toString()}`, {
        headers: {
            ...getAuthHeaders(),
        },
    })
    const data = await res.json()
    if (!res.ok) {
        console.error(data.error || 'Error al obtener los pedidos')
        return { data: [] }
    }
    return data
}

// Obtiene el historial de pedidos paginado y filtrado de un negocio
export async function obtenerHistorialPedidosNegocio({
    negocioId,
    pagina = 1,
    limit = 10,
    busqueda = '',
    estado = 'todos',
    totalMin = '',
    totalMax = '',
    horaDesde = '',
    horaHasta = '',
    ordenarPor = 'id',
    orden = 'DESC',
}) {
    const params = new URLSearchParams({
        negocio_id: String(negocioId),
        pagina: String(pagina),
        limit: String(limit),
        ordenarPor,
        orden,
    })

    
    if (busqueda.trim()) params.append('busqueda', busqueda.trim())
    if (estado && estado !== 'todos') params.append('estado', estado)
    if (totalMin !== '' && totalMin !== null && totalMin !== undefined) params.append('totalMin', String(totalMin))
    if (totalMax !== '' && totalMax !== null && totalMax !== undefined) params.append('totalMax', String(totalMax))
    if (horaDesde) params.append('horaDesde', horaDesde)
    if (horaHasta) params.append('horaHasta', horaHasta)

    const res = await fetch(`${API_URL}/pedidos/historial?${params.toString()}`, {
        headers: {
            ...getAuthHeaders(),
        },
    })
    const data = await res.json()
    if (!res.ok) {
        throw new Error(data.error || 'Error al obtener el historial de pedidos')
    }
    return data
}

// Actualiza el estado de un pedido (por ejemplo: preparando o completado)
export async function actualizarEstadoPedido(pedidoId, estado) {
    const res = await fetch(`${API_URL}/pedidos/${pedidoId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders(),
        },
        body: JSON.stringify({ estado }),
    })
    const data = await res.json()
    if (!res.ok) {
        console.error(data.error || 'Error al actualizar el estado del pedido')
        return null
    }
    return data
}

// Rechaza o elimina (baja lógica) un pedido
export async function rechazarPedido(pedidoId) {
    const res = await fetch(`${API_URL}/pedidos/${pedidoId}`, {
        method: 'DELETE',
        headers: {
            ...getAuthHeaders(),
        },
    })
    const data = await res.json()
    if (!res.ok) {
        console.error(data.error || 'Error al rechazar el pedido')
        return null
    }
    return data
}
