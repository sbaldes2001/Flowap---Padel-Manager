import { getTorneoById } from "../actions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Trophy, Users } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { notFound } from "next/navigation"

interface PageProps {
    params: Promise<{
        id: string
    }>
}

export default async function TorneoDetailPage({ params }: PageProps) {
    const { id } = await params
    const { data: torneo } = await getTorneoById(id)

    if (!torneo) {
        notFound()
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/dashboard/torneos">
                        <ArrowLeft className="h-5 w-5 text-slate-500" />
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-3">
                        {torneo.nombre}
                        <Badge variant="outline" className="border-yellow-200 bg-yellow-50 text-yellow-700">
                            {torneo.estado}
                        </Badge>
                    </h2>
                    <p className="text-slate-500 flex items-center text-sm mt-1">
                        <Calendar className="h-3 w-3 mr-2" />
                        {format(new Date(torneo.fechaInicio), "d 'de' MMMM", { locale: es })} - {format(new Date(torneo.fechaFin), "d 'de' MMMM", { locale: es })}
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-2 border-slate-200 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg text-slate-800">Fixture & Partidos</CardTitle>
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/torneos/${id}/inscripciones`}>
                                <Users className="mr-2 h-4 w-4" />
                                Gestionar Inscripciones
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="border border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50">
                            <Trophy className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-slate-600 font-medium">Gestión de Partidos</p>
                            <p className="text-sm text-slate-500 mt-1">
                                La funcionalidad para generar el fixture y cargar resultados estará disponible próximamente.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                                Detalles
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                                <span className="text-sm text-slate-600">Formato</span>
                                <span className="font-medium text-slate-900">{torneo.tipo}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                                <span className="text-sm text-slate-600">Partidos</span>
                                <span className="font-medium text-slate-900">{(torneo as any)._count?.partidos || 0}</span>
                            </div>
                            {torneo.notas && (
                                <div className="pt-2">
                                    <span className="text-sm text-slate-600 block mb-1">Notas</span>
                                    <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-md border border-slate-100">
                                        {torneo.notas}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
