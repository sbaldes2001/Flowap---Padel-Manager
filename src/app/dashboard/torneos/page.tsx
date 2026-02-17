
import { Suspense } from "react"
import { getTorneos, eliminarTorneo } from "./actions"
import { NuevoTorneoModal } from "./components/nuevo-torneo-modal"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Trophy, Users, Trash2, ArrowRight } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default async function TorneosPage() {
    const { data: torneos } = await getTorneos()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">
                        Torneos
                    </h2>
                    <p className="text-slate-500 mt-1">
                        Gestión de competencias y ligas.
                    </p>
                </div>
                <NuevoTorneoModal />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {torneos?.map((torneo) => (
                    <Card key={torneo.id} className="bg-white border-slate-200 overflow-hidden group hover:shadow-md transition-all">
                        <div className="h-1 bg-yellow-400" />
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-xl text-slate-800">
                                    {torneo.nombre}
                                </CardTitle>
                                <Badge variant="outline" className="border-yellow-200 bg-yellow-50 text-yellow-700">
                                    {torneo.estado}
                                </Badge>
                            </div>
                            <p className="text-sm text-slate-500 flex items-center mt-2">
                                <Calendar className="h-3 w-3 mr-2" />
                                {format(new Date(torneo.fechaInicio), "d MMM", { locale: es })} - {format(new Date(torneo.fechaFin), "d MMM", { locale: es })}
                            </p>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between text-slate-600">
                                    <span className="flex items-center text-slate-400"><Trophy className="h-4 w-4 mr-2" /> Formato</span>
                                    <span className="font-medium">{torneo.tipo}</span>
                                </div>
                                <div className="flex items-center justify-between text-slate-600">
                                    <span className="flex items-center text-slate-400"><Users className="h-4 w-4 mr-2" /> Partidos</span>
                                    <span className="font-medium">{torneo._count?.partidos || 0} confirmados</span>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-between border-t border-slate-100 pt-4 bg-slate-50/50">
                            <form action={async () => {
                                "use server"
                                await eliminarTorneo(torneo.id)
                            }}>
                                <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-600 hover:bg-rose-50">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </form>
                            <Button asChild size="sm" className="bg-slate-800 hover:bg-slate-700 text-white">
                                <Link href={`/dashboard/torneos/${torneo.id}`}>
                                    Ver Fixture <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}

                {(!torneos || torneos.length === 0) && (
                    <div className="col-span-full text-center py-12 border border-dashed border-slate-300 rounded-lg bg-slate-50">
                        <Trophy className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900">No hay torneos activos</h3>
                        <p className="text-slate-500">Crea un nuevo torneo para comenzar.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
