"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
// Ensure CalendarClock is imported if you want to use it, otherwise keep CalendarDays
import { LayoutDashboard, CalendarDays, Users, ShoppingCart, Trophy, FileBarChart, CalendarClock, Settings } from "lucide-react"

const routes = [
    {
        label: "Inicio",
        icon: LayoutDashboard,
        href: "/dashboard",
        color: "text-sky-400",
    },
    {
        label: "Canchas",
        icon: CalendarDays,
        href: "/dashboard/canchas",
        color: "text-violet-400",
    },
    {
        label: "Reservas",
        icon: CalendarClock,
        href: "/dashboard/reservas",
        color: "text-blue-400",
    },
    {
        label: "Jugadores",
        icon: Users,
        href: "/dashboard/jugadores",
        color: "text-pink-400",
    },
    {
        label: "Caja & Ventas",
        icon: ShoppingCart,
        href: "/dashboard/caja",
        color: "text-orange-400",
    },
    {
        label: "Torneos",
        icon: Trophy,
        href: "/dashboard/torneos",
        color: "text-yellow-400",
    },
    {
        label: "Equipo",
        icon: Users,
        href: "/dashboard/equipo",
        color: "text-indigo-400",
    },
    {
        label: "Reportes",
        icon: FileBarChart,
        href: "/dashboard/reportes",
        color: "text-emerald-400",
    },
    {
        label: "Configuración",
        icon: Settings,
        href: "/dashboard/configuracion",
        color: "text-slate-400",
    },
]

export const Sidebar = () => {
    const pathname = usePathname()

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-[#0f172a] text-white border-r border-white/5 relative">
            <div className="px-6 py-6">
                <Link href="/dashboard" className="flex items-center justify-center mb-10 transition-transform hover:scale-105">
                    <div className="relative w-40 h-auto">
                        <img
                            src="/fp-logo.png"
                            alt="Flowap Padel Manager"
                            className="object-contain w-full h-full drop-shadow-md"
                        />
                    </div>
                </Link>

                <div className="space-y-1">
                    {routes.map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer rounded-xl transition-all duration-200 relative",
                                pathname === route.href
                                    ? "text-white bg-sky-500 shadow-lg shadow-sky-500/20"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <div className="flex items-center flex-1">
                                <route.icon
                                    className={cn(
                                        "h-5 w-5 mr-3",
                                        pathname === route.href ? "text-white" : "text-slate-400 group-hover:text-white"
                                    )}
                                />
                                {route.label}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mt-auto px-6 py-6 border-t border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center">
                        <span className="font-bold text-xs">AD</span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-white">Administrador</p>
                        <p className="text-xs text-slate-400">Admin</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
