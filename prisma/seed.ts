import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    console.log("Seeding database...")

    // 1. Create Default Club
    const club = await prisma.club.create({
        data: {
            nombre: "Club Demo",
            slug: "demo",
            estado: "ACTIVE",
        }
    })
    console.log("Created Club:", club.nombre)

    // 2. Create Admin User (CLUB_ADMIN)
    const hashedPassword = await bcrypt.hash("admin123", 10)

    const admin = await prisma.user.create({
        data: {
            email: "admin@demo.com",
            name: "Admin Demo",
            password: hashedPassword,
            role: "CLUB_ADMIN",
            clubId: club.id
        }
    })
    console.log("Created Admin User:", admin.email)

    // 3. Create Flowap Admin (Super Admin)
    const flowapAdmin = await prisma.user.create({
        data: {
            email: "super@flowap.com",
            name: "Flowap Super Admin",
            password: hashedPassword,
            role: "FLOWAP_ADMIN",
            // No clubId for super admin
        }
    })
    console.log("Created Flowap Admin:", flowapAdmin.email)

    // 4. Create Courts for Demo Club
    await prisma.cancha.createMany({
        data: [
            { nombre: "Cancha 1", tipo: "CUBIERTA", precioDia: 10000, precioNoche: 14000, clubId: club.id },
            { nombre: "Cancha 2", tipo: "DESCUBIERTA", precioDia: 8000, precioNoche: 12000, clubId: club.id },
            { nombre: "Cancha 3", tipo: "CUBIERTA", precioDia: 10000, precioNoche: 14000, clubId: club.id },
        ]
    })
    console.log("Created 3 Courts")
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
