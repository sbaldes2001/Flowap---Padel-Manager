"use client"

import { useRouter, useSearchParams } from "next/navigation"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

export function FiltrosJugadores() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const nivel = searchParams.get("nivel")
    const posicion = searchParams.get("posicion")

    const handleFilterChange = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value && value !== "todos") {
            params.set(key, value)
        } else {
            params.delete(key)
        }
        router.push(`?${params.toString()}`)
    }

    const clearFilters = () => {
        router.push("/dashboard/jugadores")
    }

    return (
        <div className="flex flex-col sm:flex-row gap-2 mb-6">
            <Select value={nivel || "todos"} onValueChange={(val) => handleFilterChange("nivel", val)}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="todos">Todas las categorías</SelectItem>
                    <SelectItem value="PRIMERA">1ra Categoría</SelectItem>
                    <SelectItem value="SEGUNDA">2da Categoría</SelectItem>
                    <SelectItem value="TERCERA">3ra Categoría</SelectItem>
                    <SelectItem value="CUARTA">4ta Categoría</SelectItem>
                    <SelectItem value="QUINTA">5ta Categoría</SelectItem>
                    <SelectItem value="SEXTA">6ta Categoría</SelectItem>
                    <SelectItem value="SEPTIMA">7ma Categoría</SelectItem>
                    <SelectItem value="OCTAVA">8va Categoría</SelectItem>
                    <SelectItem value="NOVENA">9na Categoría</SelectItem>
                </SelectContent>
            </Select>

            <Select value={posicion || "todos"} onValueChange={(val) => handleFilterChange("posicion", val)}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Posición" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="todos">Todas las posiciones</SelectItem>
                    <SelectItem value="DRIVE">Drive</SelectItem>
                    <SelectItem value="REVES">Revés</SelectItem>
                    <SelectItem value="AMBOS">Ambos</SelectItem>
                </SelectContent>
            </Select>

            {(nivel || posicion) && (
                <Button variant="ghost" size="icon" onClick={clearFilters} className="text-slate-500">
                    <X className="h-4 w-4" />
                </Button>
            )}
        </div>
    )
}
