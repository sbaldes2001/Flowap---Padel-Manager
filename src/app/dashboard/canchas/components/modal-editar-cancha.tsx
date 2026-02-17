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
import { Loader2, Pencil, CheckCircle } from "lucide-react"
import { actualizarCancha } from "../actions"
import { toast } from "sonner"
import { Cancha } from "@prisma/client"
import { Switch } from "@/components/ui/switch"

interface ModalEditarCanchaProps {
    cancha: Cancha
}

export function ModalEditarCancha({ cancha }: ModalEditarCanchaProps) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)
        const result = await actualizarCancha(cancha.id, null, formData)

        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success("Cancha actualizada correctamente")
            setOpen(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-sky-600 hover:text-sky-700 hover:bg-sky-50">
                    <Pencil className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Editar Cancha</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="nombre">Nombre</Label>
                        <Input id="nombre" name="nombre" defaultValue={cancha.nombre} required />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="tipo">Tipo</Label>
                        <Select name="tipo" defaultValue={cancha.tipo}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="CUBIERTA">Cubierta 🏠</SelectItem>
                                <SelectItem value="DESCUBIERTA">Descubierta ☀️</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="precioDia">Precio Día</Label>
                            <Input id="precioDia" name="precioDia" type="number" defaultValue={cancha.precioDia.toString()} min="0" required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="precioNoche">Precio Noche</Label>
                            <Input id="precioNoche" name="precioNoche" type="number" defaultValue={cancha.precioNoche.toString()} min="0" required />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 py-2">
                        <div className="flex items-center space-x-2">
                            <Switch id="activo" name="activo" defaultChecked={cancha.activo} />
                            <Label htmlFor="activo">Cancha Activa</Label>
                        </div>
                    </div>

                    <Button type="submit" disabled={isLoading} className="mt-2 bg-sky-600 hover:bg-sky-700">
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Guardar Cambios
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
