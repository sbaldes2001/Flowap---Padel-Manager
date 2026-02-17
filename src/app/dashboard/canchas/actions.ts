"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { z } from "zod"
import { auth } from "@/lib/auth"

// Schema básico para validación
const canchaSchema = z.object({
    nombre: z.string().min(1, "El nombre es requerido"),
    tipo: z.enum(["CUBIERTA", "DESCUBIERTA"]),
    precioDia: z.number().min(0),
    precioNoche: z.number().min(0),
})

export async function crearCancha(prevState: any, formData: FormData) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    const validatedFields = canchaSchema.safeParse({
        nombre: formData.get("nombre"),
        tipo: formData.get("tipo"),
        precioDia: Number(formData.get("precioDia")),
        precioNoche: Number(formData.get("precioNoche")),
    })

    if (!validatedFields.success) {
        return { error: "Datos inválidos. Verifique los campos." }
    }

    try {
        await prisma.cancha.create({
            data: {
                ...validatedFields.data,
                club: {
                    connect: { id: clubId }
                }
            }
        })
        revalidatePath("/dashboard/canchas")
        return { success: "Cancha creada correctamente" }
    } catch (error) {
        return { error: "Error al crear la cancha" }
    }
}

export async function eliminarCancha(id: string) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        // Verify ownership
        const result = await prisma.cancha.deleteMany({
            where: {
                id: id,
                clubId: clubId
            }
        })

        if (result.count === 0) return { error: "No se pudo eliminar (no encontrado o sin permisos)" }

        revalidatePath("/dashboard/canchas")
        return { success: true }
    } catch (error) {
        return { error: "Error al eliminar" }
    }
}

export async function actualizarCancha(id: string, prevState: any, formData: FormData) {
    const session = await auth()
    if (!session?.user?.id || !session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    const validatedFields = canchaSchema.safeParse({
        nombre: formData.get("nombre"),
        tipo: formData.get("tipo"),
        precioDia: Number(formData.get("precioDia")),
        precioNoche: Number(formData.get("precioNoche")),
    })

    if (!validatedFields.success) {
        return { error: "Datos inválidos. Verifique los campos." }
    }

    const activo = formData.get("activo") === "on"

    try {
        const result = await prisma.cancha.updateMany({
            where: {
                id: id,
                clubId: clubId
            },
            data: {
                ...validatedFields.data,
                activo: activo
            }
        })

        if (result.count === 0) return { error: "No se pudo actualizar (no encontrado o sin permisos)" }

        revalidatePath("/dashboard/canchas")
        return { success: "Cancha actualizada correctamente" }
    } catch (error) {
        return { error: "Error al actualizar la cancha" }
    }
}
