"use server"

import { prisma } from "@/lib/db/prisma"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import bcrypt from "bcryptjs"
import { z } from "zod"

const ClubSchema = z.object({
    nombre: z.string().min(3),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
    emailAdmin: z.string().email(),
    nombreAdmin: z.string().min(3),
    passwordAdmin: z.string().min(6),
})

export async function createClub(formData: FormData) {
    const data = {
        nombre: formData.get("nombre"),
        slug: formData.get("slug"),
        emailAdmin: formData.get("emailAdmin"),
        nombreAdmin: formData.get("nombreAdmin"),
        passwordAdmin: formData.get("passwordAdmin"),
    }

    const parsed = ClubSchema.safeParse(data)

    if (!parsed.success) {
        return { error: "Datos inválidos. Verifique los campos." }
    }

    const { nombre, slug, emailAdmin, nombreAdmin, passwordAdmin } = parsed.data

    try {
        // Check if slug or email exists
        const existingClub = await prisma.club.findUnique({ where: { slug } })
        if (existingClub) return { error: "El slug ya existe." }

        const existingUser = await prisma.user.findUnique({ where: { email: emailAdmin } })
        if (existingUser) return { error: "El email del admin ya existe." }

        const hashedPassword = await bcrypt.hash(passwordAdmin, 10)

        // Transaction: Create Club + Create Admin User
        await prisma.$transaction(async (tx) => {
            const club = await tx.club.create({
                data: {
                    nombre,
                    slug,
                    estado: "PILOT",
                    pilotExpiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days
                }
            })

            await tx.user.create({
                data: {
                    name: nombreAdmin,
                    email: emailAdmin,
                    password: hashedPassword,
                    role: "CLUB_ADMIN",
                    clubId: club.id
                }
            })
        })

    } catch (error) {
        console.error("Error creating club:", error)
        return { error: "Error interno al crear el club." }
    }

    revalidatePath("/admin")
    redirect("/admin")
}
