"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import { z } from "zod"
import { Role } from "@prisma/client"

const clubSchema = z.object({
    nombre: z.string().min(1, "El nombre es requerido"),
    slug: z.string().min(1, "El slug es requerido").optional(), // Optional for update maybe?
})

export async function getClubSettings() {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }

    // Allow CLUB_USER to read? Maybe restricted to ADMIN for settings page
    if (session.user.role !== Role.CLUB_ADMIN && session.user.role !== Role.FLOWAP_ADMIN) {
        return { error: "Permisos insuficientes" }
    }

    const { clubId } = session.user

    try {
        const club = await prisma.club.findUnique({
            where: { id: clubId }
        })
        return { success: true, data: club }
    } catch (error) {
        return { error: "Error al cargar configuración del club" }
    }
}

export async function updateClubSettings(prevState: any, formData: FormData) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }

    if (session.user.role !== Role.CLUB_ADMIN && session.user.role !== Role.FLOWAP_ADMIN) {
        return { error: "Permisos insuficientes" }
    }

    const { clubId } = session.user

    const validatedFields = clubSchema.safeParse({
        nombre: formData.get("nombre"),
        // slug: formData.get("slug"), // Slug update might be tricky due to URLs/uniqueness
    })

    if (!validatedFields.success) {
        return { error: "Datos inválidos" }
    }

    const { nombre } = validatedFields.data

    try {
        await prisma.club.update({
            where: { id: clubId },
            data: { nombre }
        })

        revalidatePath("/dashboard")
        return { success: "Configuración actualizada" }
    } catch (error) {
        return { error: "Error al actualizar el club" }
    }
}
