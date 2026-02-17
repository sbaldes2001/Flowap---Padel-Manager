"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { Role } from "@prisma/client"

const userSchema = z.object({
    name: z.string().min(1, "El nombre es requerido"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
})

export async function getUsers() {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }
    const { clubId } = session.user

    try {
        const users = await prisma.user.findMany({
            where: { clubId },
            orderBy: { name: 'asc' },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                activo: true,
                createdAt: true
            }
        })
        return { success: true, data: users }
    } catch (error) {
        return { error: "Error al cargar usuarios" }
    }
}

export async function createUser(prevState: any, formData: FormData) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }

    // Only CLUB_ADMIN or FLOWAP_ADMIN can create users
    if (session.user.role !== "CLUB_ADMIN" && session.user.role !== "FLOWAP_ADMIN") {
        return { error: "Permisos insuficientes" }
    }

    const { clubId } = session.user

    const validatedFields = userSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
    })

    if (!validatedFields.success) {
        return { error: "Datos inválidos. Verifique los campos." }
    }

    const { name, email, password } = validatedFields.data

    try {
        // Check if email exists (globally or just show generic error)
        const existingUser = await prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            return { error: "El email ya está registrado" }
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: "CLUB_USER", // Default role for staff
                clubId,
                activo: true
            }
        })

        revalidatePath("/dashboard/equipo")
        return { success: "Usuario creado correctamente" }
    } catch (error) {
        return { error: "Error al crear usuario" }
    }
}

export async function deleteUser(userId: string) {
    const session = await auth()
    if (!session?.user?.clubId) return { error: "No autorizado" }

    if (session.user.role !== "CLUB_ADMIN" && session.user.role !== "FLOWAP_ADMIN") {
        return { error: "Permisos insuficientes" }
    }

    const { clubId } = session.user

    // Prevent deleting self
    if (session.user.id === userId) {
        return { error: "No puedes eliminar tu propia cuenta" }
    }

    try {
        // Verify user belongs to club
        const result = await prisma.user.deleteMany({
            where: {
                id: userId,
                clubId
            }
        })

        if (result.count === 0) return { error: "Usuario no encontrado o sin permisos" }

        revalidatePath("/dashboard/equipo")
        return { success: true }
    } catch (error) {
        return { error: "Error al eliminar usuario" }
    }
}
