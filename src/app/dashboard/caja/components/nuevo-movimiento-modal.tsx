"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import { crearMovimiento } from "../actions"
import { toast } from "sonner"

export function NuevoMovimientoModal() {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)
        const result = await crearMovimiento(formData)

        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success("Movimiento registrado")
            setOpen(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">Registrar Gasto/Ingreso</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Nuevo Movimiento</DialogTitle>
                    <DialogDescription>
                        Registre gastos varios (limpieza, insumos) o ingresos extra.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label>Tipo</Label>
                        <Select name="tipo" defaultValue="GASTO">
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="GASTO">Gasto / Retiro</SelectItem>
                                <SelectItem value="INGRESO_OTRO">Ingreso Varios</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label>Monto ($)</Label>
                        <Input name="monto" type="number" min="0" step="0.01" required />
                    </div>

                    <div className="grid gap-2">
                        <Label>Detalle / Motivo</Label>
                        <Input name="detalle" placeholder="Ej: Compra Art. Limpieza" required />
                    </div>

                    <div className="grid gap-2">
                        <Label>Medio de Pago</Label>
                        <Select name="medioPago" defaultValue="EFECTIVO">
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="EFECTIVO">Efectivo</SelectItem>
                                <SelectItem value="TRANSFERENCIA">Transferencia</SelectItem>
                                <SelectItem value="DEBITO">Débito</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Registrar
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
