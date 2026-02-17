"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cobrarReserva } from "../actions"
import { toast } from "sonner"
import { format } from "date-fns"
import { CreditCard, Loader2 } from "lucide-react"

interface ReservaDetalleModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    reserva: any | null
    onEdit?: (reserva: any) => void
}

export function ReservaDetalleModal({ open, onOpenChange, reserva, onEdit }: ReservaDetalleModalProps) {
    const [loading, setLoading] = useState(false)
    const [medioPago, setMedioPago] = useState("EFECTIVO")
    const [modoCobro, setModoCobro] = useState(false)

    if (!reserva) return null

    const handleCobrar = async () => {
        setLoading(true)
        const res = await cobrarReserva(reserva.id, medioPago as any)
        setLoading(false)

        if (res?.error) {
            toast.error(res.error)
        } else {
            toast.success("Reserva cobrada exitosamente")
            setModoCobro(false)
            onOpenChange(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={(val) => {
            onOpenChange(val)
            if (!val) setModoCobro(false)
        }}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Detalle de Reserva</DialogTitle>
                    <DialogDescription>
                        {format(new Date(reserva.fecha), "dd/MM/yyyy")} • {format(new Date(reserva.horaInicio), "HH:mm")} - {format(new Date(reserva.horaFin), "HH:mm")}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="flex items-center justify-between">
                        <Label>Estado Pago</Label>
                        <Badge variant={reserva.pagado ? "default" : "destructive"}>
                            {reserva.pagado ? "PAGADO" : "PENDIENTE"}
                        </Badge>
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Cliente / Jugador</Label>
                        <div className="font-medium text-lg">
                            {reserva.jugadores?.[0]?.jugador?.nombre || reserva.nombreContacto || "Sin nombre"}
                        </div>
                        {reserva.telefonoContacto && (
                            <div className="text-sm text-muted-foreground">{reserva.telefonoContacto}</div>
                        )}
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Cancha</Label>
                        <div className="font-medium">
                            {reserva.cancha?.nombre}
                        </div>
                    </div>

                    {reserva.notas && (
                        <div className="p-2 bg-muted rounded-md text-sm italic">
                            "{reserva.notas}"
                        </div>
                    )}

                    <div className="flex justify-between items-center border-t pt-4">
                        <span className="font-bold text-lg">Total</span>
                        <span className="font-bold text-xl">${Number(reserva.precio).toLocaleString()}</span>
                    </div>

                    {!reserva.pagado && modoCobro && (
                        <div className="space-y-3 bg-muted/30 p-3 rounded-md border mt-2">
                            <Label>Seleccionar Medio de Pago</Label>
                            <Select value={medioPago} onValueChange={setMedioPago}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="EFECTIVO">Efectivo</SelectItem>
                                    <SelectItem value="TRANSFERENCIA">Transferencia</SelectItem>
                                    <SelectItem value="DEBITO">Débito</SelectItem>
                                    <SelectItem value="CREDITO">Crédito</SelectItem>
                                    <SelectItem value="MERCADOPAGO">MercadoPago</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button className="w-full" onClick={handleCobrar} disabled={loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Confirmar Cobro
                            </Button>
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    {!reserva.pagado && !modoCobro && (
                        <Button className="w-full sm:w-auto bg-green-600 hover:bg-green-700" onClick={() => setModoCobro(true)}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Cobrar Reserva
                        </Button>
                    )}
                    {/* Aqui podrian ir botones de Editar / Cancelar */}
                    {onEdit && (
                        <Button variant="outline" className="bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200" onClick={() => onEdit(reserva)}>
                            Editar
                        </Button>
                    )}
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cerrar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
