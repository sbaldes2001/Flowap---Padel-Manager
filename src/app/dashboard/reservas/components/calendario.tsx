"use client"

import { useState, useEffect } from "react"
import { format, addDays, subDays, isSameDay, setHours, startOfDay, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, startOfMonth, endOfMonth, addMonths, subMonths, isSameMonth } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Plus, LayoutGrid, List } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "sonner"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { NuevaReservaModal } from "./modal-nueva-reserva"
import { ReservaDetalleModal } from "./reserva-detalle-modal"
import { useRouter } from "next/navigation"

interface CalendarioProps {
    canchas: { id: string; nombre: string }[]
    reservas: any[]
    jugadores: { id: string; nombre: string }[]
    initialDate: Date
    initialView: string
}

export function Calendario({ canchas, reservas, jugadores, initialDate, initialView }: CalendarioProps) {
    const router = useRouter()
    const [date, setDate] = useState<Date>(initialDate)
    const [view, setView] = useState<string>(initialView) // "day", "week", "month"
    const [modalOpen, setModalOpen] = useState(false)
    const [detailOpen, setDetailOpen] = useState(false)
    const [selectedReserva, setSelectedReserva] = useState<any>(null)
    const [selectedSlot, setSelectedSlot] = useState<{ canchaId: string, hora: string } | null>(null)

    // Update URL when date or view changes
    const updateUrl = (newDate: Date, newView: string) => {
        const params = new URLSearchParams()
        params.set("fecha", newDate.toISOString())
        params.set("view", newView)
        router.push(`?${params.toString()}`)
    }

    const handleDateChange = (newDate: Date) => {
        setDate(newDate)
        updateUrl(newDate, view)
    }

    const handleViewChange = (newView: string) => {
        setView(newView)
        updateUrl(date, newView)
    }

    // Navigation handlers
    const handlePrev = () => {
        if (view === "day") handleDateChange(subDays(date, 1))
        if (view === "week") handleDateChange(subWeeks(date, 1))
        if (view === "month") handleDateChange(subMonths(date, 1))
    }

    const handleNext = () => {
        if (view === "day") handleDateChange(addDays(date, 1))
        if (view === "week") handleDateChange(addWeeks(date, 1))
        if (view === "month") handleDateChange(addMonths(date, 1))
    }

    const handleToday = () => {
        handleDateChange(new Date())
    }

    // Generar rangos de horas (8:00 a 23:00)
    const hours = Array.from({ length: 16 }, (_, i) => i + 8)

    // Función par abrir modal al clickear un hueco vacío
    const handleSlotClick = (canchaId: string, hour: number, dayDate?: Date) => {
        // Si estamos en vista semanal, usar la fecha de la columna, sino la fecha actual
        const slotDate = dayDate || date

        // Ajustar la fecha seleccionada en el estado local para que el modal la tome
        setDate(slotDate)

        setSelectedSlot({
            canchaId,
            hora: `${hour.toString().padStart(2, '0')}:00`
        })
        setModalOpen(true)
    }

    // Render Helpers
    const getHeaderText = () => {
        if (view === "day") return format(date, "EEEE d 'de' MMMM", { locale: es })
        if (view === "week") {
            const start = startOfWeek(date, { weekStartsOn: 1 })
            const end = endOfWeek(date, { weekStartsOn: 1 })
            return `${format(start, "d MMM", { locale: es })} - ${format(end, "d MMM", { locale: es })}`
        }
        if (view === "month") return format(date, "MMMM yyyy", { locale: es })
        return ""
    }

    return (
        <div className="flex flex-col h-full space-y-4">
            {/* Header del Calendario */}
            <div className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                <div className="flex items-center space-x-4">
                    <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
                        <Button variant="ghost" size="icon" onClick={handlePrev} className="hover:bg-white text-slate-600 hover:text-slate-900 hover:shadow-sm">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" className={cn("min-w-[240px] justify-center font-medium text-slate-700 hover:bg-white hover:text-slate-900 mx-1 hover:shadow-sm capitalize")}>
                                    <CalendarIcon className="mr-2 h-4 w-4 text-sky-500" />
                                    {getHeaderText()}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 border-slate-200 bg-white text-slate-900" align="center">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={(d) => d && handleDateChange(d)}
                                    initialFocus
                                    className="p-3"
                                />
                            </PopoverContent>
                        </Popover>
                        <Button variant="ghost" size="icon" onClick={handleNext} className="hover:bg-white text-slate-600 hover:text-slate-900 hover:shadow-sm">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleToday}
                        className="text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                    >
                        Hoy
                    </Button>

                    <div className="border-l border-slate-200 h-6 mx-2" />

                    <Tabs value={view} onValueChange={handleViewChange} className="w-[300px]">
                        <TabsList className="grid w-full grid-cols-3 bg-slate-100">
                            <TabsTrigger value="day">Día</TabsTrigger>
                            <TabsTrigger value="week">Semana</TabsTrigger>
                            <TabsTrigger value="month">Mes</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
                <Button
                    onClick={() => { setSelectedSlot(null); setSelectedReserva(null); setModalOpen(true); }}
                    className="bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-900/10"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Reserva
                </Button>
            </div>

            {/* Content Container */}
            <div className="flex-1 overflow-hidden bg-white rounded-xl border border-slate-200 shadow-sm relative flex flex-col">

                {/* DAY VIEW */}
                {view === "day" && (
                    <div className="flex-1 overflow-auto min-w-[800px] fancy-scrollbar">
                        {/* Header Canchas (Sticky) */}
                        <div className="grid grid-cols-[60px_1fr] sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                            <div className="p-3 border-r border-slate-200 flex items-center justify-center">
                                <Clock className="h-4 w-4 text-slate-400" />
                            </div>
                            <div className="grid" style={{ gridTemplateColumns: `repeat(${canchas.length}, 1fr)` }}>
                                {canchas.map(cancha => (
                                    <div key={cancha.id} className="p-3 text-center font-semibold text-sm border-r border-slate-200 last:border-r-0 text-slate-700">
                                        {cancha.nombre}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Body Horas */}
                        <div className="relative">
                            {hours.map(hour => (
                                <div key={hour} className="grid grid-cols-[60px_1fr] border-b border-slate-100 last:border-b-0 h-[80px]">
                                    <div className="border-r border-slate-200 p-2 text-xs text-slate-400 text-center relative font-medium bg-slate-50/50">
                                        <span className="relative -top-3">{hour}:00</span>
                                    </div>
                                    <div className="grid relative" style={{ gridTemplateColumns: `repeat(${canchas.length}, 1fr)` }}>
                                        {canchas.map(cancha => (
                                            <div
                                                key={`${cancha.id}-${hour}`}
                                                className="border-r border-slate-100 last:border-r-0 h-full hover:bg-sky-50 cursor-pointer transition-colors group relative"
                                                onClick={() => handleSlotClick(cancha.id, hour)}
                                            >
                                                <div className="hidden group-hover:flex items-center justify-center h-full opacity-50">
                                                    <Plus className="h-6 w-6 text-sky-200" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* Reservas Overlay */}
                            {reservas.filter(r => isSameDay(new Date(r.horaInicio), date)).map(reserva => {
                                const start = new Date(reserva.horaInicio)
                                const end = new Date(reserva.horaFin)
                                const startHour = start.getHours() + (start.getMinutes() / 60)
                                const durationCurrent = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
                                const heightPerHour = 80
                                const top = (startHour - 8) * heightPerHour
                                const height = durationCurrent * heightPerHour
                                const canchaIndex = canchas.findIndex(c => c.id === reserva.canchaId)
                                if (canchaIndex === -1) return null;

                                return (
                                    <div
                                        key={reserva.id}
                                        className={cn(
                                            "absolute z-20 rounded border text-xs overflow-hidden cursor-pointer transition-all hover:scale-[1.02] hover:z-30 shadow-sm",
                                            reserva.tipo === "PARTIDO" ? "bg-orange-100 border-orange-300 text-orange-900 hover:shadow-orange-200" :
                                                reserva.tipo === "CLASE" ? "bg-emerald-100 border-emerald-300 text-emerald-900 hover:shadow-emerald-200" :
                                                    reserva.tipo === "TORNEO" ? "bg-purple-100 border-purple-300 text-purple-900 hover:shadow-purple-200" :
                                                        reserva.pagado
                                                            ? "bg-emerald-100 border-emerald-300 text-emerald-900 hover:shadow-emerald-200"
                                                            : "bg-sky-100 border-sky-300 text-sky-900 hover:shadow-sky-200",
                                        )}
                                        style={{
                                            top: `${top}px`,
                                            height: `${height - 4}px`,
                                            left: `calc(60px + (100% - 60px) * ${canchaIndex} / ${canchas.length} + 4px)`,
                                            width: `calc((100% - 60px) / ${canchas.length} - 8px)`
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            setSelectedReserva(reserva)
                                            setDetailOpen(true)
                                        }}
                                    >
                                        <div className="flex flex-col h-full p-2 relative">
                                            <div className={cn("absolute left-0 top-0 bottom-0 w-1",
                                                reserva.tipo === "PARTIDO" ? "bg-orange-500" :
                                                    reserva.tipo === "CLASE" ? "bg-emerald-600" :
                                                        reserva.tipo === "TORNEO" ? "bg-purple-600" :
                                                            reserva.pagado ? "bg-emerald-500" : "bg-sky-500"
                                            )} />
                                            <div className="font-bold flex justify-between items-start pl-2">
                                                <span className="opacity-90">{format(start, "HH:mm")} - {format(end, "HH:mm")}</span>
                                                {reserva.tipo === "PARTIDO" && <span className="text-[9px] bg-white/50 px-1 rounded ml-1">🎾 PARTIDO</span>}
                                            </div>
                                            <div className="font-bold text-sm mt-0.5 pl-2 truncate">
                                                {reserva.tipo === "PARTIDO" ? (reserva.nivelRequerido ? `Nivel: ${reserva.nivelRequerido}` : "Partido Abierto") :
                                                    reserva.tipo === "CLASE" ? "Clase" :
                                                        reserva.tipo === "TORNEO" ? "Torneo" :
                                                            (reserva.jugadores?.[0]?.jugador?.nombre || reserva.nombreContacto || "Reservado")}
                                            </div>
                                            {reserva.notas && <div className="mt-auto pl-2 truncate opacity-70 text-[10px] italic">{reserva.notas}</div>}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* WEEK VIEW - Simple Stacked List per Day (simplified) */}
                {view === "week" && (
                    <div className="flex-1 overflow-auto p-4 bg-slate-50/50">
                        <div className="grid grid-cols-7 gap-4 min-w-[1200px]">
                            {eachDayOfInterval({
                                start: startOfWeek(date, { weekStartsOn: 1 }),
                                end: endOfWeek(date, { weekStartsOn: 1 })
                            }).map((day) => {
                                const dayReservas = reservas.filter(r => isSameDay(new Date(r.horaInicio), day))
                                const isToday = isSameDay(day, new Date())

                                return (
                                    <div key={day.toISOString()} className={cn("flex flex-col rounded-lg border bg-white shadow-sm overflow-hidden", isToday ? "border-sky-500 ring-1 ring-sky-500" : "border-slate-200")}>
                                        <div className={cn("p-2 text-center border-b font-medium", isToday ? "bg-sky-50 text-sky-900" : "bg-slate-50 text-slate-700")}>
                                            <div className="text-xs uppercase opacity-70">{format(day, "EEE", { locale: es })}</div>
                                            <div className="text-lg font-bold">{format(day, "d")}</div>
                                        </div>
                                        <div className="flex-1 p-2 space-y-2 min-h-[400px]">
                                            {dayReservas.sort((a, b) => new Date(a.horaInicio).getTime() - new Date(b.horaInicio).getTime()).map(reserva => (
                                                <div
                                                    key={reserva.id}
                                                    onClick={() => {
                                                        setSelectedReserva(reserva)
                                                        setDetailOpen(true)
                                                    }}
                                                    className={cn(
                                                        "text-xs p-2 rounded border cursor-pointer hover:shadow-md transition-all",
                                                        reserva.pagado ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-sky-50 border-sky-200 text-sky-900"
                                                    )}
                                                >
                                                    <div className="font-bold mb-1 flex justify-between">
                                                        <span>{format(new Date(reserva.horaInicio), "HH:mm")}</span>
                                                        <span className="opacity-70">{reserva.cancha.nombre}</span>
                                                    </div>
                                                    <div className="truncate font-medium">{reserva.jugadores?.[0]?.jugador?.nombre || reserva.nombreContacto || "Reservado"}</div>
                                                </div>
                                            ))}
                                            {dayReservas.length === 0 && (
                                                <div className="text-center py-8 text-slate-300 italic text-xs">Sin reservas</div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* MONTH VIEW - Classic Grid */}
                {view === "month" && (
                    <div className="flex-1 overflow-auto p-4">
                        <div className="grid grid-cols-7 border-b border-slate-200 mb-2">
                            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
                                <div key={day} className="text-center font-bold text-slate-500 py-2">{day}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 grid-rows-5 gap-2 h-full min-h-[600px]">
                            {/* Fill empty days */}
                            {Array.from({ length: (startOfMonth(date).getDay() + 6) % 7 }).map((_, i) => (
                                <div key={`empty-${i}`} className="bg-slate-50/30 rounded-lg"></div>
                            ))}

                            {eachDayOfInterval({
                                start: startOfMonth(date),
                                end: endOfMonth(date)
                            }).map(day => {
                                const dayReservas = reservas.filter(r => isSameDay(new Date(r.horaInicio), day))
                                const isToday = isSameDay(day, new Date())

                                return (
                                    <div
                                        key={day.toISOString()}
                                        className={cn(
                                            "border rounded-lg p-2 flex flex-col hover:border-sky-300 transition-colors bg-white",
                                            isToday ? "ring-2 ring-sky-500 ring-offset-2 z-10" : "border-slate-200"
                                        )}
                                        onClick={() => {
                                            setDate(day)
                                            setView('day')
                                            updateUrl(day, 'day')
                                        }}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className={cn("font-bold text-sm h-6 w-6 flex items-center justify-center rounded-full", isToday ? "bg-sky-500 text-white" : "text-slate-700")}>
                                                {format(day, "d")}
                                            </span>
                                            {dayReservas.length > 0 && (
                                                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                                                    {dayReservas.length}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-1 overflow-y-auto max-h-[100px] fancy-scrollbar">
                                            {dayReservas.slice(0, 3).map(reserva => (
                                                <div key={reserva.id} className="text-[10px] truncate px-1 rounded bg-sky-50 text-sky-900 border border-sky-100">
                                                    {format(new Date(reserva.horaInicio), "HH:mm")} {reserva.jugadores?.[0]?.jugador?.nombre || "Reservado"}
                                                </div>
                                            ))}
                                            {dayReservas.length > 3 && (
                                                <div className="text-[10px] text-slate-400 text-center">+ {dayReservas.length - 3} más</div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Nueva Reserva */}
            <NuevaReservaModal
                open={modalOpen}
                onOpenChange={(open) => {
                    setModalOpen(open)
                    if (!open) setSelectedReserva(null) // Clear selection on close to avoid sticky edit state
                }}
                canchas={canchas}
                jugadores={jugadores}
                canchaId={selectedSlot?.canchaId}
                horaInicio={selectedSlot?.hora}
                fecha={date}
                reserva={selectedReserva}
            />

            {/* Modal Detalle Reserva (Cobro) */}
            <ReservaDetalleModal
                open={detailOpen}
                onOpenChange={setDetailOpen}
                reserva={selectedReserva}
                onEdit={(reserva) => {
                    setDetailOpen(false)
                    setModalOpen(true)
                    // selectedReserva is already set
                }}
            />
        </div>
    )
}
