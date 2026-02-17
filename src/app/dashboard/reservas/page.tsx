import { prisma } from "@/lib/db/prisma"
import { getReservasPorFecha, getReservasPorRango } from "./actions"
import { Calendario } from "./components/calendario"
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns"

import { auth } from "@/lib/auth"

export default async function ReservasPage(props: { searchParams: Promise<{ fecha?: string, view?: string }> }) {
    const session = await auth()
    if (!session?.user?.clubId) return null
    const { clubId } = session.user

    const searchParams = await props.searchParams
    // Default to today or selected date
    const fechaStr = searchParams.fecha
    const view = searchParams.view || "day" // day, week, month
    const currentDate = fechaStr ? new Date(fechaStr) : new Date()

    // Determinamos el rango de fechas segun la vista
    let start = startOfDay(currentDate)
    let end = endOfDay(currentDate)

    if (view === "week") {
        start = startOfWeek(currentDate, { weekStartsOn: 1 }) // Lunes
        end = endOfWeek(currentDate, { weekStartsOn: 1 })
    } else if (view === "month") {
        start = startOfMonth(currentDate)
        end = endOfMonth(currentDate)
    }

    // Fetch canchas
    const canchas = await prisma.cancha.findMany({
        where: { activo: true, clubId },
        orderBy: { nombre: 'asc' }
    })

    // Fetch jugadores (lite)
    const jugadores = await prisma.jugador.findMany({
        where: { clubId },
        select: { id: true, nombre: true },
        orderBy: { nombre: 'asc' }
    })

    // Fetch reservas server-side for initial load
    // Usamos la nueva funcion por rango
    const reservasResult = await getReservasPorRango(start, end)
    const reservas = (reservasResult.success && reservasResult.data) ? reservasResult.data : []

    // Serializar objetos (Decimal -> Number) para evitar error en Client Component
    const safeCanchas = canchas.map(c => ({
        ...c,
        precioDia: c.precioDia.toNumber(),
        precioNoche: c.precioNoche.toNumber(),
    }))

    const safeReservas = reservas.map(r => ({
        ...r,
        precio: r.precio.toNumber(),
    }))

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-3xl font-bold tracking-tight">Reservas</h2>
            </div>

            <div className="flex-1 bg-background rounded-lg border shadow-sm p-4 overflow-hidden">
                <Calendario
                    canchas={safeCanchas}
                    reservas={safeReservas}
                    jugadores={jugadores}
                    initialDate={currentDate}
                    initialView={view}
                />
            </div>
        </div>
    )
}
