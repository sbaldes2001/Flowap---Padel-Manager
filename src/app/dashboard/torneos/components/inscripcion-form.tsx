"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlayerSelect } from "../../reservas/components/player-select"
import { inscribirPareja } from "../actions"
import { toast } from "sonner"
import { Loader2, Plus, Users } from "lucide-react"

interface InscripcionFormProps {
    torneoId: string
    jugadores: { id: string; nombre: string }[]
}

export function InscripcionForm({ torneoId, jugadores }: InscripcionFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [jugador1, setJugador1] = useState("")
    const [jugador2, setJugador2] = useState("")

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault()

        if (!jugador1 || !jugador2) {
            toast.error("Debes seleccionar dos jugadores")
            return
        }

        if (jugador1 === jugador2) {
            toast.error("Los jugadores deben ser distintos")
            return
        }

        setIsLoading(true)
        const result = await inscribirPareja(torneoId, jugador1, jugador2)
        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success(result.success)
            setJugador1("")
            setJugador2("")
        }
    }

    return (
        <Card className="border-slate-200 shadow-sm bg-slate-50/50">
            <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Nueva Inscripción
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Jugador 1</Label>
                            <PlayerSelect
                                jugadores={jugadores}
                                name="jugador1"
                                placeholder="Seleccionar..."
                                value={jugador1}
                                onValueChange={setJugador1}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Jugador 2</Label>
                            <PlayerSelect
                                jugadores={jugadores}
                                name="jugador2"
                                placeholder="Seleccionar..."
                                value={jugador2}
                                onValueChange={setJugador2}
                            />
                        </div>
                    </div>
                    <Button type="submit" className="w-full bg-slate-900" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Plus className="mr-2 h-4 w-4" /> Inscribir Pareja
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
