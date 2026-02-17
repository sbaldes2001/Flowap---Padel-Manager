"use client"

import { useState } from "react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Loader2 } from "lucide-react"
import { crearJugador } from "../actions"
import { toast } from "sonner"

export function NuevoJugadorModal() {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)
        const result = await crearJugador(null, formData)

        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success("Jugador creado correctamente")
            setOpen(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Nuevo Jugador
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Agregar Jugador</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="nombre">Nombre Completo</Label>
                        <Input id="nombre" name="nombre" placeholder="Ej: Juan Pérez" required />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="telefono">Teléfono</Label>
                        <Input id="telefono" name="telefono" placeholder="Ej: +54 9 11..." />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="nivel">Nivel</Label>
                        <Select name="nivel">
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Nivel" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="PRIMERA">1ra Categoría 🥇</SelectItem>
                                <SelectItem value="SEGUNDA">2da Categoría 🥈</SelectItem>
                                <SelectItem value="TERCERA">3ra Categoría 🥉</SelectItem>
                                <SelectItem value="CUARTA">4ta Categoría</SelectItem>
                                <SelectItem value="QUINTA">5ta Categoría</SelectItem>
                                <SelectItem value="SEXTA">6ta Categoría</SelectItem>
                                <SelectItem value="SEPTIMA">7ma Categoría</SelectItem>
                                <SelectItem value="OCTAVA">8va Categoría</SelectItem>
                                <SelectItem value="NOVENA">9na Categoría 🐣</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="posicion">Posición en cancha</Label>
                        <Select name="posicion">
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Posición" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="DRIVE">Drive (Derecha)</SelectItem>
                                <SelectItem value="REVES">Revés</SelectItem>
                                <SelectItem value="AMBOS">Ambos Lados</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="observaciones">Observaciones</Label>
                        <Input id="observaciones" name="observaciones" placeholder="Notas adicionales..." />
                    </div>

                    <Button type="submit" disabled={isLoading} className="mt-2">
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Guardar
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
