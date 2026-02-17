
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    console.log("Conectando a la DB...")
    try {
        const jugadores = await prisma.jugador.findMany({
            take: 5
        })
        console.log("✅ Conexión exitosa. Jugadores encontrados:", jugadores.length)
        console.log(jugadores)
    } catch (e) {
        console.error("❌ Error de conexión:", e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
