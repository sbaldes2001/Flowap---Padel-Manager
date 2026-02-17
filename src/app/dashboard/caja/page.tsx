import { getEstadoCaja } from "./actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { AbrirCajaModal } from "./components/abrir-caja-modal"
import { CerrarCajaModal } from "./components/cerrar-caja-modal"
import { NuevoMovimientoModal } from "./components/nuevo-movimiento-modal"
import { NuevaVentaModal } from "./components/nueva-venta-modal"
import { TablaMovimientos } from "./components/tabla-movimientos"
import { formatCurrency } from "@/lib/utils"
import { AlertTriangle, TrendingDown, TrendingUp, Wallet } from "lucide-react"

export default async function CajaPage() {
    const { data: caja } = await getEstadoCaja()

    if (!caja) {
        return (
            <div className="flex flex-col h-[calc(100vh-100px)] items-center justify-center space-y-4">
                <div className="text-center space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">Caja Cerrada</h2>
                    <p className="text-muted-foreground">No hay una caja abierta actualmente.</p>
                </div>
                <AbrirCajaModal />
            </div>
        )
    }

    // Calcular saldo actual en vivo
    // Saldo Inicial + Otros Ingresos - Gastos + (Ingresos por Reservas/Ventas no sumados explícitamente en el modelo pero sí en movimientos?
    // El modelo tiene acumuladores `otrosIngresos` y `gastos`. 
    // Para simplificar, calcularemos en base a movimientos si el modelo no estuviera actualizado, pero usaremos los campos del modelo + inicial.
    // O mejor, sumamos movimientos en tiempo real para display.

    let ingresos = 0
    let egresos = 0

    caja.movimientos.forEach(m => {
        if (m.tipo.startsWith("INGRESO")) ingresos += Number(m.monto)
        if (m.tipo === "GASTO") egresos += Number(m.monto)
    })

    const saldoActual = Number(caja.montoInicial) + ingresos - egresos

    return (
        <div className="flex flex-col space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Caja Diaria</h2>
                    <p className="text-muted-foreground">
                        Abierta por {caja.abiertaPor.name} • {caja.openedAt.toLocaleTimeString()}
                    </p>
                </div>
                <div className="flex space-x-2">
                    <NuevaVentaModal />
                    <NuevoMovimientoModal />
                    <CerrarCajaModal cajaId={caja.id} saldoEsperado={saldoActual} />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Saldo en Caja (Teórico)</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(saldoActual)}</div>
                        <p className="text-xs text-muted-foreground">
                            Inicio: {formatCurrency(Number(caja.montoInicial))}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">+{formatCurrency(ingresos)}</div>
                        <p className="text-xs text-muted-foreground">
                            Reservas, Ventas y Otros
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Gastos / Retiros</CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">-{formatCurrency(egresos)}</div>
                        <p className="text-xs text-muted-foreground">
                            Pagos a proveedores, retiros
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                <h3 className="text-xl font-semibold">Movimientos del Turno</h3>
                <Separator />
                <TablaMovimientos movimientos={caja.movimientos} />
            </div>
        </div>
    )
}
