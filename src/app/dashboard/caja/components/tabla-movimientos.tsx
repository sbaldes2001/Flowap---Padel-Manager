import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface TablaMovimientosProps {
    movimientos: any[]
}

export function TablaMovimientos({ movimientos }: TablaMovimientosProps) {
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Hora</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Detalle</TableHead>
                        <TableHead>Medio Pago</TableHead>
                        <TableHead>Usuario</TableHead>
                        <TableHead className="text-right">Monto</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {movimientos.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                No hay movimientos en este turno
                            </TableCell>
                        </TableRow>
                    ) : (
                        movimientos.map((mov) => (
                            <TableRow key={mov.id}>
                                <TableCell>{format(new Date(mov.createdAt), "HH:mm", { locale: es })}</TableCell>
                                <TableCell>
                                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${mov.tipo === "GASTO"
                                        ? "bg-red-50 text-red-700 ring-red-600/10"
                                        : "bg-green-50 text-green-700 ring-green-600/10"
                                        }`}>
                                        {mov.tipo.replace("_", " ")}
                                    </span>
                                </TableCell>
                                <TableCell>{mov.detalle || "-"}</TableCell>
                                <TableCell className="capitalize">{mov.medioPago.toLowerCase()}</TableCell>
                                <TableCell>{mov.creador?.name}</TableCell>
                                <TableCell className={`text-right font-bold ${mov.tipo === "GASTO" ? "text-red-600" : "text-green-600"
                                    }`}>
                                    {mov.tipo === "GASTO" ? "-" : "+"}{formatCurrency(Number(mov.monto))}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
