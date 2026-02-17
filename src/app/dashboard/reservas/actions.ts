"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { format } from "date-fns"
import { EstadoReserva, MedioPago } from "@prisma/client"
import { addMinutes, endOfDay, isBefore, startOfDay } from "date-fns"

// Esquema de validación para nueva reserva
const reservaSchema = z.object({
    canchaId: z.string().min(1, "Seleccione una cancha"),
    fecha: z.date(),
    horaInicio: z.string(), // Formato HH:mm
    duracion: z.number().min(30).default(90), // Minutos (60, 90, 120)
    precio: z.number().min(0),
    nombreContacto: z.string().optional(), // Para reserva rápida sin jugador registrado
    telefonoContacto: z.string().optional(),
    notas: z.string().optional(),
})

async function getSessionData() {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) {
        return null
    }
    return { userId: session.user.id, clubId: session.user.clubId as string }
}

export async function getReservasPorFecha(fecha: Date) {
    const sessionData = await getSessionData()
    if (!sessionData) return { success: false, error: "No autorizado" }
    const { clubId } = sessionData

    const start = startOfDay(fecha)
    const end = endOfDay(fecha)

    try {
        const reservas = await prisma.reserva.findMany({
            where: {
                cancha: { clubId: clubId }, // Filter by club via Cancha relation
                horaInicio: {
                    gte: start,
                    lte: end,
                },
                estado: {
                    not: "CANCELADA"
                }
            },
            include: {
                cancha: true,
                jugadores: {
                    include: {
                        jugador: true
                    }
                }
            }
        })
        return { success: true, data: reservas }
    } catch (error) {
        console.error(error)
        return { success: false, error: "Error al cargar reservas" }
    }
}

export async function getReservasPorRango(start: Date, end: Date) {
    const sessionData = await getSessionData()
    if (!sessionData) return { success: false, error: "No autorizado" }
    const { clubId } = sessionData

    try {
        const reservas = await prisma.reserva.findMany({
            where: {
                cancha: { clubId: clubId },
                horaInicio: {
                    gte: start,
                    lte: end,
                },
                estado: {
                    not: "CANCELADA"
                }
            },
            include: {
                cancha: true,
                jugadores: {
                    include: {
                        jugador: true
                    }
                }
            }
        })
        return { success: true, data: reservas }
    } catch (error) {
        console.error(error)
        return { success: false, error: "Error al cargar reservas" }
    }
}

export async function crearReserva(formData: FormData) {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado o expiró sesión" }
    const { userId, clubId } = sessionData

    // Verify user exists and belongs to club
    const userExists = await prisma.user.findFirst({
        where: { id: userId, clubId: clubId }
    })

    if (!userExists) {
        return { error: "Usuario no válido. Por favor ingrese nuevamente." }
    }

    // Parse data
    const fechaRaw = formData.get("fecha") as string
    const horaInicioRaw = formData.get("horaInicio") as string

    try {
        const [year, month, day] = fechaRaw.split("-").map(Number)
        const [hours, minutes] = horaInicioRaw.split(":").map(Number)

        const fechaBase = new Date(year, month - 1, day)
        const fechaHoraInicio = new Date(year, month - 1, day, hours, minutes)
        const duracion = Number(formData.get("duracion")) || 90
        const fechaHoraFin = addMinutes(fechaHoraInicio, duracion)

        const canchaId = formData.get("canchaId") as string

        // Verify cancha belongs to club
        const cancha = await prisma.cancha.findFirst({
            where: { id: canchaId, clubId: clubId }
        })
        if (!cancha) return { error: "Cancha no válida" }

        const ocupada = await prisma.reserva.findFirst({
            where: {
                canchaId,
                estado: { not: "CANCELADA" },
                OR: [
                    { horaInicio: { lte: fechaHoraInicio }, horaFin: { gt: fechaHoraInicio } },
                    { horaInicio: { lt: fechaHoraFin }, horaFin: { gte: fechaHoraFin } },
                    { horaInicio: { gte: fechaHoraInicio }, horaFin: { lte: fechaHoraFin } }
                ]
            }
        })

        if (ocupada) return { error: "La cancha ya está ocupada en ese horario." }

        const reserva = await prisma.reserva.create({
            data: {
                canchaId,
                fecha: fechaBase, // Guardamos fecha pura para búsquedas rápidas
                horaInicio: fechaHoraInicio,
                horaFin: fechaHoraFin,
                precio: Number(formData.get("precio")),
                estado: "CONFIRMADA",
                notas: formData.get("notas") as string,
                nombreContacto: formData.get("nombreContacto") as string,
                telefonoContacto: formData.get("telefonoContacto") as string,
                tipo: (formData.get("tipo") as any) || "ALQUILER",
                nivelRequerido: formData.get("nivelRequerido") === "CUALQUIERA" ? null : (formData.get("nivelRequerido") as any) || null,
                cupoMaximo: formData.get("cupoMaximo") ? Number(formData.get("cupoMaximo")) : null,
                createdBy: userId,
                jugadores: {
                    create: (() => {
                        const ids: string[] = []
                        const mainId = formData.get("jugadorId") as string
                        if (mainId) ids.push(mainId)

                        // Check extra players
                        for (let i = 1; i <= 4; i++) {
                            const pid = formData.get(`jugador${i}`) as string
                            if (pid && pid !== "none" && !ids.includes(pid)) {
                                ids.push(pid)
                            }
                        }

                        return ids.map(id => ({ jugadorId: id }))
                    })()
                }
            }
        })

        revalidatePath("/dashboard/reservas")
        return { success: "Reserva creada con éxito" }
    } catch (error) {
        console.error("Error creating reserva:", error)
        return { error: "Error al guardar la reserva: " + (error as Error).message }
    }
}

export async function cobrarReserva(reservaId: string, medioPago: MedioPago) {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado" }
    const { userId, clubId } = sessionData

    // Buscar caja abierta del club
    const caja = await prisma.cajaDiaria.findFirst({
        where: { clubId: clubId, estadoAbierta: true }
    })

    if (!caja) return { error: "No hay caja abierta. Debe abrir la caja antes de cobrar." }

    // Verificar reserva pertenezca a una cancha del club
    const reserva = await prisma.reserva.findFirst({
        where: {
            id: reservaId,
            cancha: { clubId: clubId }
        }
    })

    if (!reserva) return { error: "Reserva no encontrada" }
    if (reserva.pagado) return { error: "La reserva ya está pagada" }

    try {
        await prisma.$transaction(async (tx) => {
            await tx.reserva.update({
                where: { id: reservaId },
                data: { pagado: true, medioPago: medioPago }
            })

            await tx.movimientoCaja.create({
                data: {
                    cajaId: caja.id,
                    tipo: "INGRESO_RESERVA",
                    monto: reserva.precio,
                    medioPago: medioPago,
                    detalle: `Cobro Reserva ${format(reserva.fecha, "dd/MM")} ${format(reserva.horaInicio, "HH:mm")}`,
                    reservaId: reserva.id,
                    createdBy: userId
                }
            })
        })

        revalidatePath("/dashboard/reservas")
        revalidatePath("/dashboard/caja")
        return { success: "Cobro registrado correctamente" }

    } catch (error) {
        console.error("Error cobrando reserva:", error)
        return { error: "Error al procesar el cobro" }
    }
}

export async function updateReserva(id: string, formData: FormData) {
    const sessionData = await getSessionData()
    if (!sessionData) return { error: "No autorizado" }
    const { clubId } = sessionData

    try {
        // Verificar propiedad
        const existing = await prisma.reserva.findFirst({
            where: { id, cancha: { clubId: clubId } }
        })
        if (!existing) return { error: "No tiene permiso para editar esta reserva" }

        const fechaRaw = formData.get("fecha") as string
        const horaInicioRaw = formData.get("horaInicio") as string
        const [year, month, day] = fechaRaw.split("-").map(Number)
        const [hours, minutes] = horaInicioRaw.split(":").map(Number)
        const fechaBase = new Date(year, month - 1, day)
        const fechaHoraInicio = new Date(year, month - 1, day, hours, minutes)
        const duracion = Number(formData.get("duracion")) || 90
        const fechaHoraFin = addMinutes(fechaHoraInicio, duracion)

        // Parse Players
        const ids: string[] = []
        const mainId = formData.get("jugadorId") as string
        if (mainId) ids.push(mainId)
        for (let i = 1; i <= 4; i++) {
            const pid = formData.get(`jugador${i}`) as string
            if (pid && pid !== "none" && !ids.includes(pid)) ids.push(pid)
        }

        // Verify cancha (if changed) belongs to club
        const newCanchaId = formData.get("canchaId") as string
        if (newCanchaId !== existing.canchaId) {
            const cancha = await prisma.cancha.findFirst({
                where: { id: newCanchaId, clubId: clubId }
            })
            if (!cancha) return { error: "Cancha no válida" }
        }

        await prisma.reserva.update({
            where: { id },
            data: {
                canchaId: newCanchaId,
                fecha: fechaBase,
                horaInicio: fechaHoraInicio,
                horaFin: fechaHoraFin,
                precio: Number(formData.get("precio")),
                notas: formData.get("notas") as string,
                nombreContacto: formData.get("nombreContacto") as string,
                telefonoContacto: formData.get("telefonoContacto") as string,
                tipo: (formData.get("tipo") as any) || "ALQUILER",
                nivelRequerido: formData.get("nivelRequerido") === "CUALQUIERA" ? null : (formData.get("nivelRequerido") as any) || null,

                cupoMaximo: formData.get("cupoMaximo") ? Number(formData.get("cupoMaximo")) : null,

                jugadores: {
                    deleteMany: {},
                    create: ids.map(id => ({ jugadorId: id }))
                }
            }
        })

        revalidatePath("/dashboard/reservas")
        return { success: "Reserva actualizada" }
    } catch (error) {
        console.error("Error updating reserva:", error)
        return { error: "Error al actualizar: " + (error as Error).message }
    }
}
