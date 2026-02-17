"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import { MedioPago, TipoMovimiento } from "@prisma/client"

export async function getProductos() {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        const productos = await prisma.producto.findMany({
            where: {
                activo: true,
                clubId: clubId
            },
            orderBy: { nombre: 'asc' }
        })
        return { success: true, data: productos }
    } catch (error) {
        return { error: "Error al cargar productos" }
    }
}

interface ItemVenta {
    productoId: string
    cantidad: number
    precioUnitario: number
}

export async function registrarVenta(items: ItemVenta[], medioPago: MedioPago, total: number) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
    const { userId, clubId } = session.user

    if (items.length === 0) return { error: "El carrito está vacío" }

    // Buscar caja abierta del club
    const caja = await prisma.cajaDiaria.findFirst({
        where: {
            clubId: clubId,
            estadoAbierta: true
        }
    })

    if (!caja) return { error: "No hay caja abierta. Debe abrir la caja antes de vender." }

    try {
        // Transacción: Crear Venta, Items, Descontar Stock, Crear Movimiento Caja
        await prisma.$transaction(async (tx) => {
            // 1. Crear Venta
            const venta = await tx.venta.create({
                data: {
                    clubId: clubId,
                    total,
                    medioPago,
                    createdBy: userId,
                }
            })

            // 2. Crear Items y Descontar Stock
            for (const item of items) {
                // Verify product belongs to club
                const producto = await tx.producto.findFirst({
                    where: { id: item.productoId, clubId: clubId }
                })

                if (!producto) throw new Error(`Producto ${item.productoId} no válido`)

                await tx.ventaItem.create({
                    data: {
                        ventaId: venta.id,
                        productoId: item.productoId,
                        cantidad: item.cantidad,
                        precioUnitario: item.precioUnitario,
                        subtotal: item.cantidad * item.precioUnitario
                    }
                })

                await tx.producto.update({
                    where: { id: item.productoId },
                    data: { stockActual: { decrement: item.cantidad } }
                })
            }

            // 3. Crear Movimiento en Caja
            await tx.movimientoCaja.create({
                data: {
                    cajaId: caja.id,
                    tipo: "INGRESO_VENTA",
                    monto: total,
                    medioPago: medioPago,
                    detalle: `Venta #${venta.id.slice(-4)} (${items.length} items)`,
                    ventaId: venta.id,
                    createdBy: userId
                }
            })
        })

        revalidatePath("/dashboard/caja")
        return { success: "Venta registrada con éxito" }

    } catch (error) {
        console.error("Error transaccion venta:", error)
        return { error: "Error al procesar la venta" }
    }
}
