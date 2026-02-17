"use server"

import { prisma } from "@/lib/db/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { TipoTorneo } from "@prisma/client"

export async function getTorneos() {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        const torneos = await prisma.torneo.findMany({
            where: { clubId: clubId },
            orderBy: { fechaInicio: 'desc' },
            include: {
                _count: {
                    select: { partidos: true }
                }
            }
        })
        return { success: true, data: torneos }
    } catch (error) {
        console.error("Error al obtener torneos:", error)
        return { error: "Error al cargar los torneos" }
    }
}

export async function getTorneoById(id: string) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        const torneo = await prisma.torneo.findFirst({
            where: {
                id: id,
                clubId: clubId
            },
            include: {
                partidos: {
                    orderBy: { fechaHora: 'asc' },
                    include: {
                        cancha: true
                    }
                }
            }
        })
        if (!torneo) return { error: "Torneo no encontrado" }
        return { success: true, data: torneo }
    } catch (error) {
        console.error("Error al obtener torneo:", error)
        return { error: "Error al cargar el torneo" }
    }
}

export async function crearTorneo(data: {
    nombre: string
    fechaInicio: Date
    fechaFin: Date
    tipo: TipoTorneo
    notas?: string
}) {
    try {
        const session = await auth()
        if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
        const { clubId } = session.user

        const torneo = await prisma.torneo.create({
            data: {
                nombre: data.nombre,
                fechaInicio: data.fechaInicio,
                fechaFin: data.fechaFin,
                tipo: data.tipo,
                notas: data.notas,
                estado: "PROGRAMADO",
                clubId: clubId
            }
        })

        revalidatePath("/dashboard/torneos")
        return { success: true, data: torneo }
    } catch (error) {
        console.error("Error al crear torneo:", error)
        return { error: "Error al crear el torneo" }
    }
}

export async function eliminarTorneo(id: string) {
    try {
        const session = await auth()
        if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
        const { clubId } = session.user

        // Ensure user is admin of the club or system admin
        // But simpler: just check clubId ownership via deleteMany

        const result = await prisma.torneo.deleteMany({
            where: {
                id: id,
                clubId: clubId
            }
        })

        if (result.count === 0) return { error: "No se pudo eliminar (no encontrado o sin permisos)" }

        revalidatePath("/dashboard/torneos")
        return { success: true }
    } catch (error) {
        return { error: "No se pudo eliminar el torneo" }
    }
}

export async function getInscripciones(torneoId: string) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        const inscripciones = await prisma.torneoInscripcion.findMany({
            where: {
                torneoId,
                torneo: { clubId } // Ensure ownership
            },
            include: {
                jugador1: true,
                jugador2: true
            },
            orderBy: { createdAt: 'desc' }
        })
        return { success: true, data: inscripciones }
    } catch (error) {
        return { error: "Error al cargar inscripciones" }
    }
}

export async function inscribirPareja(torneoId: string, jugador1Id: string, jugador2Id: string) {
    console.log("Inscribiendo pareja:", { torneoId, jugador1Id, jugador2Id }) // Debug log

    const session = await auth()
    if (!session?.user?.clubId) {
        console.log("No autorizado (sin clubId)")
        return { error: "No autorizado" }
    }
    const { clubId } = session.user

    if (!jugador1Id || !jugador2Id) {
        console.log("Faltan jugadores")
        return { error: "Debes seleccionar dos jugadores" }
    }

    if (jugador1Id === jugador2Id) {
        return { error: "Los jugadores deben ser distintos" }
    }

    try {
        // Verify tournament belongs to club
        const torneo = await prisma.torneo.findFirst({
            where: { id: torneoId, clubId }
        })
        if (!torneo) {
            console.log("Torneo no encontrado o no pertenece al club")
            return { error: "Torneo no encontrado" }
        }

        // Check availability (both players not already in THIS tournament)
        // Check for specific player registration to give better feedback
        const conflictJ1 = await prisma.torneoInscripcion.findFirst({
            where: {
                torneoId,
                OR: [{ jugador1Id: jugador1Id }, { jugador2Id: jugador1Id }]
            },
            include: { jugador1: true, jugador2: true }
        })

        if (conflictJ1) {
            console.log("Conflicto J1", conflictJ1)
            return { error: `El jugador se encuentra inscrito en otra pareja.` }
        }

        const conflictJ2 = await prisma.torneoInscripcion.findFirst({
            where: {
                torneoId,
                OR: [{ jugador1Id: jugador2Id }, { jugador2Id: jugador2Id }]
            }
        })

        if (conflictJ2) {
            console.log("Conflicto J2", conflictJ2)
            return { error: `El segundo jugador ya está inscrito en el torneo.` }
        }

        await prisma.torneoInscripcion.create({
            data: {
                torneoId,
                jugador1Id,
                jugador2Id
            }
        })

        revalidatePath(`/dashboard/torneos/${torneoId}`)
        return { success: "Pareja inscrita correctamente" }
    } catch (error: any) {
        console.error("Error BD:", error)
        return { error: `Error detallado: ${error.message}` }
    }
}

export async function eliminarInscripcion(inscripcionId: string, torneoId: string) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        await prisma.torneoInscripcion.deleteMany({
            where: {
                id: inscripcionId,
                torneo: { clubId }
            }
        })

        revalidatePath(`/dashboard/torneos/${torneoId}`)
        return { success: "Inscripción eliminada" }
    } catch (error) {
        return { error: "Error al eliminar inscripción" }
    }
}
