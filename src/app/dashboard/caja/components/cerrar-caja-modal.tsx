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
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { cerrarCaja } from "../actions"
import { toast } from "sonner"
import { formatCurrency } from "@/lib/utils"

interface CerrarCajaModalProps {
    cajaId: string
    saldoEsperado: number
}

export function CerrarCajaModal({ cajaId, saldoEsperado }: CerrarCajaModalProps) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)
        const saldoReal = Number(formData.get("saldoReal"))
        const observaciones = formData.get("observaciones") as string

        const result = await cerrarCaja(cajaId, saldoReal, observaciones)

        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success("Caja cerrada correctamente")
            setOpen(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive">Cerrar Caja</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Cerrar Turno de Caja</DialogTitle>
                    <DialogDescription>
                        Verifique el dinero físico. El sistema espera: <span className="font-bold">{formatCurrency(saldoEsperado)}</span>
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="saldoReal">Saldo Real en Efectivo ($)</Label>
                        <Input
                            id="saldoReal"
                            name="saldoReal"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Ingrese lo que cuenta..."
                            required
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="observaciones">Observaciones</Label>
                        <Textarea
                            id="observaciones"
                            name="observaciones"
                            placeholder="Diferencias, billetes rotos, etc."
                        />
                    </div>
                    <Button type="submit" variant="destructive" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Confirmar Cierre
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
