import { prisma } from "@/lib/db/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ModalEditarCancha } from "./components/modal-editar-cancha"
import { Button } from "@/components/ui/button"
import { Trash2, MapPin } from "lucide-react"
import { NuevaCanchaModal } from "./components/modal-nueva-cancha"
import { eliminarCancha } from "./actions"
import { Badge } from "@/components/ui/badge"

import { auth } from "@/lib/auth"

export default async function CanchasPage() {
    const session = await auth()
    if (!session?.user?.clubId) return null
    const { clubId } = session.user

    const canchas = await prisma.cancha.findMany({
        where: { clubId },
        orderBy: { nombre: 'asc' }
    })

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">
                        Canchas
                    </h2>
                    <p className="text-slate-500 mt-1">
                        Gestión de pistas y tarifas.
                    </p>
                </div>
                <NuevaCanchaModal />
            </div>

            <Card className="border-slate-200">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50 hover:bg-slate-50">
                                <TableHead className="w-[100px] text-slate-500 font-medium">Estado</TableHead>
                                <TableHead className="text-slate-500 font-medium">Nombre</TableHead>
                                <TableHead className="text-slate-500 font-medium">Tipo</TableHead>
                                <TableHead className="text-right text-slate-500 font-medium">Precio Día</TableHead>
                                <TableHead className="text-right text-slate-500 font-medium">Precio Noche</TableHead>
                                <TableHead className="text-right text-slate-500 font-medium">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {canchas.map((cancha) => (
                                <TableRow key={cancha.id} className="hover:bg-slate-50/50">
                                    <TableCell>
                                        <Badge variant="outline" className={cancha.activo ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}>
                                            {cancha.activo ? "Activa" : "Inactiva"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium text-slate-900">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 bg-sky-50 rounded-md text-sky-600">
                                                <MapPin className="h-4 w-4" />
                                            </div>
                                            {cancha.nombre}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-slate-600">
                                            {cancha.tipo === "CUBIERTA" ? "🏠 Cubierta" : "☀️ Descubierta"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-slate-700">
                                        ${cancha.precioDia.toLocaleString('es-AR')}
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-slate-700">
                                        ${cancha.precioNoche.toLocaleString('es-AR')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <ModalEditarCancha cancha={cancha} />
                                            <form action={async () => {
                                                "use server"
                                                await eliminarCancha(cancha.id)
                                            }}>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </form>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
