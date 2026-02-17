"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { NivelJugador, PosicionJugador } from "@prisma/client"

const jugadorSchema = z.object({
    nombre: z.string().min(1, "El nombre es requerido"),
    telefono: z.string().optional(),
    nivel: z.nativeEnum(NivelJugador).optional(),
    posicion: z.nativeEnum(PosicionJugador).optional(),
    observaciones: z.string().optional(),
})

export async function getJugadores(filters?: { nivel?: NivelJugador, posicion?: PosicionJugador }) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        const where: any = { clubId } // Filter by club
        if (filters?.nivel) where.nivel = filters.nivel
        if (filters?.posicion) where.posicion = filters.posicion

        const jugadores = await prisma.jugador.findMany({
            where,
            orderBy: { nombre: 'asc' }
        })
        return { success: true, data: jugadores }
    } catch (error) {
        console.error("Error fetching jugadores:", error)
        return { error: "Error al cargar jugadores" }
    }
}

export async function crearJugador(prevState: any, formData: FormData) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    const nivelRaw = formData.get("nivel") as string
    const posicionRaw = formData.get("posicion") as string

    const nivel = nivelRaw && Object.values(NivelJugador).includes(nivelRaw as NivelJugador)
        ? (nivelRaw as NivelJugador)
        : undefined

    const posicion = posicionRaw && Object.values(PosicionJugador).includes(posicionRaw as PosicionJugador)
        ? (posicionRaw as PosicionJugador)
        : undefined

    const validatedFields = jugadorSchema.safeParse({
        nombre: formData.get("nombre"),
        telefono: formData.get("telefono"),
        nivel: nivel,
        posicion: posicion,
        observaciones: formData.get("observaciones"),
    })

    if (!validatedFields.success) {
        return { error: "Datos inválidos. Verifique los campos." }
    }

    try {
        const jugador = await prisma.jugador.create({
            data: {
                ...validatedFields.data,
                clubId: clubId
            }
        })
        revalidatePath("/dashboard/jugadores")
        return { success: "Jugador creado correctamente" }
    } catch (error) {
        console.error("Error creating jugador:", error)
        return { error: "Error al crear el jugador: " + (error as Error).message }
    }
}

export async function eliminarJugador(id: string) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        // Verify ownership via deleteMany
        const result = await prisma.jugador.deleteMany({
            where: {
                id: id,
                clubId: clubId
            }
        })

        if (result.count === 0) return { error: "No se puede eliminar (no encontrado o sin permisos)" }

        revalidatePath("/dashboard/jugadores")
        return { success: true }
    } catch (error) {
        return { error: "Error al eliminar" }
    }
}
