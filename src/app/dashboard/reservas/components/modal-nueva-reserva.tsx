"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { crearReserva } from "../actions"
import { toast } from "sonner"
import { format } from "date-fns"
import { PlayerSelect } from "./player-select"

interface NuevaReservaModalProps {
    canchaId?: string
    fecha?: Date // Fecha del día seleccionado
    horaInicio?: string // HH:mm
    canchas: { id: string; nombre: string }[]
    jugadores: { id: string; nombre: string }[]
    onOpenChange?: (open: boolean) => void
    open?: boolean
    reserva?: any
}

export function NuevaReservaModal({
    canchaId,
    fecha,
    horaInicio,
    canchas,
    jugadores,
    onOpenChange,
    open: controlledOpen,
    reserva
}: NuevaReservaModalProps) {
    const [internalOpen, setInternalOpen] = useState(false)
    const isControlled = controlledOpen !== undefined
    const isOpen = isControlled ? controlledOpen : internalOpen
    const setOpen = isControlled ? onOpenChange! : setInternalOpen

    const [isLoading, setIsLoading] = useState(false)
    const [tipoReserva, setTipoReserva] = useState<"jugador" | "contacto">("jugador")
    const [watchTipo, setWatchTipo] = useState("ALQUILER")

    // Default values logic
    const defaultDate = reserva ? new Date(reserva.fecha) : (fecha || new Date())
    const dateStr = format(defaultDate, "yyyy-MM-dd")
    const defaultTime = reserva ? format(new Date(reserva.horaInicio), "HH:mm") : (horaInicio || "12:00")
    const defaultCancha = reserva ? reserva.canchaId : canchaId
    const defaultDuracion = reserva ? (new Date(reserva.horaFin).getTime() - new Date(reserva.horaInicio).getTime()) / 60000 : 90
    const defaultPrecio = reserva ? reserva.precio : ""
    const defaultTipo = reserva ? (reserva.tipo || "ALQUILER") : "ALQUILER"
    const defaultNotas = reserva ? reserva.notas : ""

    // Populate state on open/reserva change
    useEffect(() => {
        if (reserva) {
            setTipoReserva(reserva.nombreContacto ? "contacto" : "jugador")
            setWatchTipo(reserva.tipo || "ALQUILER")
        }
    }, [reserva])

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)

        let result;
        if (reserva) {
            // Import dynamically to avoid circle dep issues if any, though here it's fine
            const { updateReserva } = await import("../actions")
            result = await updateReserva(reserva.id, formData)
        } else {
            result = await crearReserva(formData)
        }

        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success(reserva ? "Reserva actualizada" : "Reserva creada")
            setOpen(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{reserva ? "Editar Reserva" : "Nueva Reserva"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="grid gap-4 py-4">

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Fecha</Label>
                            <Input type="date" name="fecha" defaultValue={dateStr} required />
                        </div>
                        <div className="grid gap-2">
                            <Label>Hora Inicio</Label>
                            <Input type="time" name="horaInicio" defaultValue={defaultTime} required />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label>Cancha</Label>
                        <Select name="canchaId" defaultValue={defaultCancha}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Cancha" />
                            </SelectTrigger>
                            <SelectContent>
                                {canchas.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                        {c.nombre}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Duración (min)</Label>
                            <Select name="duracion" defaultValue={String(defaultDuracion)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="90 min" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="60">60 min</SelectItem>
                                    <SelectItem value="90">90 min</SelectItem>
                                    <SelectItem value="120">120 min</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Precio ($)</Label>
                            <Input type="number" name="precio" placeholder="0.00" defaultValue={String(defaultPrecio)} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Tipo Reserva</Label>
                            <Select name="tipo" defaultValue={defaultTipo} onValueChange={(val) => {
                                setWatchTipo(val)
                            }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Tipo" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALQUILER">Alquiler Simple</SelectItem>
                                    <SelectItem value="PARTIDO">Partido Abierto</SelectItem>
                                    <SelectItem value="CLASE">Clase</SelectItem>
                                    <SelectItem value="TORNEO">Torneo</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Nivel (Solo Partidos)</Label>
                            <Select name="nivelRequerido" defaultValue={reserva?.nivelRequerido || "CUALQUIERA"}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Nivel (Opcional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="CUALQUIERA">Cualquiera</SelectItem>
                                    <SelectItem value="PRIMERA">1ra</SelectItem>
                                    <SelectItem value="SEGUNDA">2da</SelectItem>
                                    <SelectItem value="TERCERA">3ra</SelectItem>
                                    <SelectItem value="CUARTA">4ta</SelectItem>
                                    <SelectItem value="QUINTA">5ta</SelectItem>
                                    <SelectItem value="SEXTA">6ta</SelectItem>
                                    <SelectItem value="SEPTIMA">7ma</SelectItem>
                                    <SelectItem value="OCTAVA">8va</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Selector Tipo de Reserva */}
                    <div className="flex gap-4 mb-2">
                        <Button
                            type="button"
                            variant={tipoReserva === "jugador" ? "default" : "outline"}
                            onClick={() => setTipoReserva("jugador")}
                            className="flex-1"
                        >
                            Jugador Registrado
                        </Button>
                        <Button
                            type="button"
                            variant={tipoReserva === "contacto" ? "default" : "outline"}
                            onClick={() => setTipoReserva("contacto")}
                            className="flex-1"
                        >
                            Contacto Eventual
                        </Button>
                    </div>

                    {tipoReserva === "jugador" ? (
                        <div className="grid gap-2">
                            {watchTipo === "PARTIDO" ? (
                                <div className="space-y-2">
                                    <Label>Jugadores (Hasta 4)</Label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[1, 2, 3, 4].map((i) => {
                                            // Try to find player i in existing players
                                            const existingPlayerId = reserva?.jugadores?.[i - 1]?.jugadorId || ""
                                            return (
                                                <PlayerSelect
                                                    key={i}
                                                    jugadores={jugadores}
                                                    name={`jugador${i}`}
                                                    defaultValue={existingPlayerId}
                                                    placeholder={`Jugador ${i}`}
                                                />
                                            )
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-2">
                                    <Label>Buscar Jugador</Label>
                                    <PlayerSelect
                                        jugadores={jugadores}
                                        name="jugadorId"
                                        defaultValue={reserva?.jugadores?.[0]?.jugadorId}
                                        placeholder="Seleccionar Jugador..."
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-2">
                            <Label>Nombre Contacto</Label>
                            <Input name="nombreContacto" placeholder="Nombre de quien reserva" defaultValue={reserva?.nombreContacto || ""} required />
                            <Label>Teléfono (Op)</Label>
                            <Input name="telefonoContacto" placeholder="11 1234 5678" defaultValue={reserva?.telefonoContacto || ""} />
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label>Notas</Label>
                        <Input name="notas" placeholder="Opcional" defaultValue={defaultNotas} />
                    </div>

                    <Button type="submit" disabled={isLoading} className="mt-2">
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {reserva ? "Guardar Cambios" : "Confirmar Reserva"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
