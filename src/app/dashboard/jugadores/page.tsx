import { prisma } from "@/lib/db/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, Trophy, User, ArrowLeftRight } from "lucide-react"
import { NuevoJugadorModal } from "./components/modal-nuevo-jugador"
import { FiltrosJugadores } from "./components/filtros-jugadores"
import { eliminarJugador, getJugadores } from "./actions"
import { Badge } from "@/components/ui/badge"
import { NivelJugador, PosicionJugador } from "@prisma/client"

export default async function JugadoresPage(props: { searchParams: Promise<{ nivel?: string, posicion?: string }> }) {
    const searchParams = await props.searchParams

    const nivelFilter = searchParams.nivel as NivelJugador | undefined
    const posicionFilter = searchParams.posicion as PosicionJugador | undefined

    const result = await getJugadores({ nivel: nivelFilter, posicion: posicionFilter })
    const jugadores = result.success && result.data ? result.data : []

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">
                        Jugadores
                    </h2>
                    <p className="text-slate-500 mt-1">
                        Directorio de deportistas registrados.
                    </p>
                </div>
                <NuevoJugadorModal />
            </div>

            <FiltrosJugadores />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-10">
                {jugadores.map((jugador) => (
                    <Card key={jugador.id} className="hover:shadow-md transition-all group border-slate-200">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="flex items-center space-x-3">
                                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                                    <User className="h-5 w-5" />
                                </div>
                                <div className="space-y-1">
                                    <CardTitle className="text-base font-semibold truncate leading-none text-slate-900">
                                        {jugador.nombre}
                                    </CardTitle>
                                    <p className="text-xs text-slate-500">
                                        {jugador.telefono || "Sin teléfono"}
                                    </p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-2">
                            <div className="flex flex-wrap gap-2 mb-4">
                                {jugador.nivel ? (
                                    <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-200">
                                        <Trophy className="h-3 w-3 mr-1 text-slate-500" />
                                        {jugador.nivel}
                                    </Badge>
                                ) : (
                                    <span className="text-xs text-slate-400">Sin categoría</span>
                                )}

                                {jugador.posicion ? (
                                    <Badge variant="outline" className={
                                        jugador.posicion === 'DRIVE' ? "border-emerald-200 text-emerald-700 bg-emerald-50" :
                                            jugador.posicion === 'REVES' ? "border-orange-200 text-orange-700 bg-orange-50" :
                                                "border-violet-200 text-violet-700 bg-violet-50"
                                    }>
                                        <ArrowLeftRight className="h-3 w-3 mr-1" />
                                        {jugador.posicion === 'AMBOS' ? 'Ambos Lados' : jugador.posicion === 'DRIVE' ? 'Drive' : 'Revés'}
                                    </Badge>
                                ) : (
                                    <Badge variant="outline" className="border-slate-100 text-slate-400 bg-slate-50 border-dashed">
                                        <ArrowLeftRight className="h-3 w-3 mr-1" />
                                        Sin posición
                                    </Badge>
                                )}
                            </div>

                            {jugador.observaciones && (
                                <div className="text-xs text-slate-500 italic truncate bg-slate-50 p-2 rounded mb-4 border border-slate-100">
                                    "{jugador.observaciones}"
                                </div>
                            )}

                            <form action={async () => {
                                "use server"
                                await eliminarJugador(jugador.id)
                            }}>
                                <Button variant="ghost" size="sm" className="w-full text-rose-600 hover:text-rose-700 hover:bg-rose-50">
                                    <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
