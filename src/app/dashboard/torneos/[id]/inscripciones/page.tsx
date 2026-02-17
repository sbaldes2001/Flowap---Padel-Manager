import { getTorneoById, getInscripciones, eliminarInscripcion } from "../../actions"
import { notFound } from "next/navigation"
import { InscripcionForm } from "../../components/inscripcion-form"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Trash2, ArrowLeft, Trophy } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

interface PageProps {
    params: Promise<{
        id: string
    }>
}

export default async function InscripcionesPage({ params }: PageProps) {
    const { id } = await params
    const session = await auth()
    const { clubId } = session?.user || {}
    if (!clubId) return null

    // Fetch torneo
    const { data: torneo } = await getTorneoById(id)
    if (!torneo) notFound()

    // Fetch registrations
    const { data: inscripciones } = await getInscripciones(id)

    // Fetch all players for selection
    const jugadores = await prisma.jugador.findMany({
        where: { clubId, activo: true },
        select: { id: true, nombre: true },
        orderBy: { nombre: "asc" }
    })

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href={`/dashboard/torneos/${id}`}>
                        <ArrowLeft className="h-5 w-5 text-slate-500" />
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-800">Inscripciones</h2>
                    <p className="text-slate-500 text-sm">
                        {torneo.nombre} • {inscripciones?.length || 0} Parejas inscritas
                    </p>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Formulario */}
                <div className="lg:col-span-1">
                    <InscripcionForm torneoId={id} jugadores={jugadores} />
                </div>

                {/* Lista */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50">
                                    <TableHead>Pareja</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {!inscripciones || inscripciones.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={2} className="h-24 text-center text-slate-500">
                                            No hay parejas inscritas aún.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    inscripciones.map((ins) => (
                                        <TableRow key={ins.id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <span className="p-2 bg-slate-100 rounded-full text-xs font-bold text-slate-600">
                                                        {ins.jugador1.nombre.charAt(0)}{ins.jugador2.nombre.charAt(0)}
                                                    </span>
                                                    <span>{ins.jugador1.nombre} / {ins.jugador2.nombre}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <form action={async () => {
                                                    "use server"
                                                    await eliminarInscripcion(ins.id, id)
                                                }}>
                                                    <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-700 hover:bg-rose-50">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </form>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    )
}
