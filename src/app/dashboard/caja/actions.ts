"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import { z } from "zod"
import { TipoMovimiento, MedioPago } from "@prisma/client"

async function getSessionData() {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) {
        return null
    }
    return { userId: session.user.id, clubId: session.user.clubId as string }
}

// Obtener estado actual de la caja
export async function getEstadoCaja() {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado" }
    const { clubId } = sessionData

    // Buscar caja abierta del club
    const cajaAbierta = await prisma.cajaDiaria.findFirst({
        where: { clubId: clubId, estadoAbierta: true },
        include: {
            abiertaPor: { select: { name: true, email: true } },
            movimientos: {
                orderBy: { createdAt: 'desc' },
                include: {
                    creador: { select: { name: true } }
                }
            }
        }
    })

    return { success: true, data: cajaAbierta }
}

export async function abrirCaja(formData: FormData) {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado" }
    const { userId, clubId } = sessionData

    // Verificar si ya hay una abierta en este club
    const existente = await prisma.cajaDiaria.findFirst({
        where: { clubId: clubId, estadoAbierta: true }
    })

    if (existente) return { error: "Ya existe una caja abierta" }

    const montoInicial = Number(formData.get("montoInicial"))

    try {
        await prisma.cajaDiaria.create({
            data: {
                clubId: clubId, // Important: Associate with club
                fecha: new Date(),
                montoInicial: montoInicial,
                estadoAbierta: true,
                openedBy: userId,
                openedAt: new Date(),
            }
        })
        revalidatePath("/dashboard/caja")
        return { success: "Caja abierta correctamente" }
    } catch (error) {
        console.error(error)
        return { error: "Error al abrir la caja" }
    }
}

// Cerrar caja
export async function cerrarCaja(cajaId: string, saldoFinalReal: number, observaciones?: string) {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado" }
    const { userId, clubId } = sessionData

    try {
        await prisma.cajaDiaria.update({
            where: { id: cajaId, clubId: clubId }, // Ensure it belongs to club
            data: {
                estadoAbierta: false,
                closedBy: userId,
                closedAt: new Date(),
                observaciones: observaciones,
            }
        })

        revalidatePath("/dashboard/caja")
        return { success: "Caja cerrada correctamente" }
    } catch (error) {
        return { error: "Error al cerrar caja" }
    }
}

// Registrar Movimiento Manual (Gasto o Ingreso Vario)
export async function crearMovimiento(formData: FormData) {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado" }
    const { userId, clubId } = sessionData

    const tipoRaw = formData.get("tipo") as string // INGRESO_OTRO o GASTO
    const monto = Number(formData.get("monto"))
    const detalle = formData.get("detalle") as string
    const medioPago = formData.get("medioPago") as MedioPago

    // Buscar caja activa del club
    const caja = await prisma.cajaDiaria.findFirst({
        where: { clubId: clubId, estadoAbierta: true }
    })

    if (!caja) return { error: "No hay caja abierta. Debe abrir la caja antes de registrar movimientos." }

    try {
        // Mapear string a Enum si es necesario, o confiar en el cliente
        const tipo = tipoRaw as TipoMovimiento

        // Actualizar acumuladores en CajaDiaria
        if (tipo === "GASTO") {
            await prisma.cajaDiaria.update({
                where: { id: caja.id },
                data: { gastos: { increment: monto } }
            })
        } else if (tipo === "INGRESO_OTRO") {
            await prisma.cajaDiaria.update({
                where: { id: caja.id },
                data: { otrosIngresos: { increment: monto } }
            })
        }

        await prisma.movimientoCaja.create({
            data: {
                cajaId: caja.id,
                tipo,
                monto,
                detalle,
                medioPago,
                createdBy: userId
            }
        })

        revalidatePath("/dashboard/caja")
        return { success: "Movimiento registrado" }
    } catch (error) {
        console.error(error)
        return { error: "Error al crear movimiento" }
    }
}
