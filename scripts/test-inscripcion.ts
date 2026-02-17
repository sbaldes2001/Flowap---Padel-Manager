
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    console.log("Testing inscription backend logic...")

    const club = await prisma.club.findUnique({ where: { slug: "demo" } })
    if (!club) throw new Error("Club demo not found")

    // Find a tournament or create one
    let torneo = await prisma.torneo.findFirst({ where: { clubId: club.id } })
    if (!torneo) {
        console.log("Creating temp tournament...")
        torneo = await prisma.torneo.create({
            data: {
                nombre: "Torneo Test",
                fechaInicio: new Date(),
                fechaFin: new Date(),
                tipo: "ELIMINACION",
                clubId: club.id,
                estado: "PROGRAMADO"
            }
        })
    }

    // Find 2 players
    const players = await prisma.jugador.findMany({ where: { clubId: club.id }, take: 2 })
    if (players.length < 2) throw new Error("Need at least 2 players")

    const j1 = players[0]
    const j2 = players[1]

    console.log(`Trying to register: ${j1.nombre} & ${j2.nombre} to tournament ${torneo.nombre}`)

    // Check availability manually like the action does
    const existing = await prisma.torneoInscripcion.findFirst({
        where: {
            torneoId: torneo.id,
            OR: [
                { jugador1Id: j1.id },
                { jugador2Id: j1.id },
                { jugador1Id: j2.id },
                { jugador2Id: j2.id }
            ]
        }
    })

    if (existing) {
        console.log("ALREADY REGISTERED (Expected if run twice):")
        console.log(existing)
        // Clean up to test create
        await prisma.torneoInscripcion.delete({ where: { id: existing.id } })
        console.log("Deleted existing inscription to retry.")
    }

    // Attempt create
    try {
        const inscripcion = await prisma.torneoInscripcion.create({
            data: {
                torneoId: torneo.id,
                jugador1Id: j1.id,
                jugador2Id: j2.id
            }
        })
        console.log("SUCCESS: Created Inscription", inscripcion)
    } catch (e) {
        console.error("FAILED to create inscription via Prisma directly:")
        console.error(e)
    }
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
