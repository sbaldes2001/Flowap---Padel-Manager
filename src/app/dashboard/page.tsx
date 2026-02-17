
import { StatsCard } from "@/components/dashboard/stats-card"
import { Users, TrendingUp, CalendarCheck, Clock, Plus, MonitorPlay, PiggyBank } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import { formatCurrency } from "@/lib/utils"

export default async function DashboardPage() {
    const session = await auth()
    if (!session?.user?.clubId) return null // Validado por middleware, pero tipado
    const { clubId, name } = session.user

    // 1. Fetch metrics from DB scoped to Club
    const totalJugadores = await prisma.jugador.count({
        where: { clubId }
    })

    const activeReservations = await prisma.reserva.count({
        where: {
            cancha: { clubId },
            estado: "CONFIRMADA",
            fecha: {
                gte: new Date(new Date().setHours(0, 0, 0, 0)),
                lt: new Date(new Date().setHours(23, 59, 59, 999))
            }
        }
    })

    // Calculate today's revenue (simplified for example)
    const movements = await prisma.movimientoCaja.findMany({
        where: {
            caja: { clubId },
            tipo: { in: ["INGRESO_RESERVA", "INGRESO_VENTA", "INGRESO_OTRO"] },
            createdAt: {
                gte: new Date(new Date().setHours(0, 0, 0, 0)),
                lt: new Date(new Date().setHours(23, 59, 59, 999))
            }
        },
        select: { monto: true }
    })
    const dailyRevenue = movements.reduce((acc, curr) => acc + Number(curr.monto), 0)

    // Calculate busy courts (simplified)
    const activeCourts = await prisma.reserva.count({
        where: {
            cancha: { clubId },
            estado: "CONFIRMADA",
            horaInicio: { lte: new Date() },
            horaFin: { gt: new Date() }
        }
    })

    return (
        <div className="flex flex-col h-full space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Buenas tardes, Administrador
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                        Resumen de estado del sistema.
                    </p>
                </div>
                <div className="flex items-center space-x-3">
                    <Button variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50">
                        Actualizar
                    </Button>
                    <Button asChild className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20">
                        <Link href="/dashboard/reservas?action=new">
                            <Plus className="mr-2 h-4 w-4" /> Nueva Reserva
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="Ingresos Hoy"
                    value={formatCurrency(dailyRevenue)}
                    icon={TrendingUp}
                    description="Total facturado en caja"
                    variant="primary"
                    trend={{ value: 12, label: "vs ayer", positive: true }}
                />
                <StatsCard
                    title="Canchas Activas"
                    value={activeCourts.toString()}
                    icon={MonitorPlay}
                    description="Ocupación actual"
                    variant="dark"
                />
                <StatsCard
                    title="Reservas Hoy"
                    value={activeReservations.toString()}
                    icon={CalendarCheck}
                    description="Turnos confirmados"
                    variant="primary"
                />
                <StatsCard
                    title="Jugadores"
                    value={totalJugadores.toString()}
                    icon={Users}
                    description="Total registrados"
                    variant="dark"
                    trend={{ value: 4, label: "esta semana", positive: true }}
                />
            </div>

            {/* Quick Actions & System Alerts */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                {/* Quick Actions */}
                <div className="col-span-3 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-6">Acciones Rápidas</h3>
                    <div className="space-y-3">
                        <Link href="/dashboard/reservas" className="flex items-center justify-center w-full p-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all font-medium shadow-md shadow-slate-900/10">
                            <CalendarCheck className="mr-3 h-5 w-5" />
                            Ver Calendario
                        </Link>
                        <Link href="/dashboard/caja" className="flex items-center justify-center w-full p-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-all font-medium">
                            <PiggyBank className="mr-3 h-5 w-5 text-emerald-500" />
                            Caja Diaria
                        </Link>
                        <Link href="/dashboard/jugadores" className="flex items-center justify-center w-full p-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-all font-medium">
                            <Users className="mr-3 h-5 w-5 text-sky-500" />
                            Gestionar Jugadores
                        </Link>
                    </div>
                </div>

                {/* System Activity / Alerts */}
                <div className="col-span-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-6">Actividad del Sistema</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Fake "Alert" style items */}
                        <div className="flex border-l-4 border-emerald-500 pl-4 py-1">
                            <div>
                                <h4 className="font-bold text-slate-800 flex items-center">
                                    <Clock className="w-4 h-4 mr-2 text-emerald-500" />
                                    Reserva Reciente
                                </h4>
                                <p className="text-2xl font-bold text-slate-900 mt-2">18:00</p>
                                <p className="text-sm text-slate-500">Cancha 2 • Hace 5 min</p>
                            </div>
                        </div>

                        <div className="flex border-l-4 border-sky-500 pl-4 py-1">
                            <div>
                                <h4 className="font-bold text-slate-800 flex items-center">
                                    <TrendingUp className="w-4 h-4 mr-2 text-sky-500" />
                                    Última Venta
                                </h4>
                                <p className="text-2xl font-bold text-slate-900 mt-2">$4.500</p>
                                <p className="text-sm text-slate-500">Bebidas • Hace 15 min</p>
                            </div>
                        </div>

                        <div className="flex border-l-4 border-fuchsia-500 pl-4 py-1">
                            <div>
                                <h4 className="font-bold text-slate-800 flex items-center">
                                    <Users className="w-4 h-4 mr-2 text-fuchsia-500" />
                                    Nuevo Jugador
                                </h4>
                                <p className="text-lg font-bold text-slate-900 mt-2">M. Rodriguez</p>
                                <p className="text-sm text-slate-500">Registrado hoy</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-center p-4 bg-slate-50 rounded border border-slate-100 border-dashed text-slate-400 text-sm">
                            No hay alertas pendientes
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
} 
