"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { updateClubSettings } from "../actions"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

interface ClubFormProps {
    initialData: {
        id: string
        nombre: string
        slug: string
        estado: string
    }
}

export function ClubForm({ initialData }: ClubFormProps) {
    const [isLoading, setIsLoading] = useState(false)

    async function onSubmit(formData: FormData) {
        setIsLoading(true)
        const result = await updateClubSettings(null, formData)
        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success("Configuración actualizada")
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Información del Club</CardTitle>
                <CardDescription>
                    Detalles generales de tu club.
                </CardDescription>
            </CardHeader>
            <form action={onSubmit}>
                <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="nombre">Nombre del Club</Label>
                        <Input
                            id="nombre"
                            name="nombre"
                            defaultValue={initialData.nombre}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="slug">Slug (URL)</Label>
                            <Input
                                id="slug"
                                value={initialData.slug}
                                disabled
                                className="bg-slate-50"
                            />
                            <p className="text-[10px] text-slate-500">
                                Identificador único para enlaces.
                            </p>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="estado">Estado</Label>
                            <Input
                                id="estado"
                                value={initialData.estado}
                                disabled
                                className="bg-slate-50"
                            />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="id">ID del Club</Label>
                        <Input
                            id="id"
                            value={initialData.id}
                            disabled
                            className="bg-slate-50 font-mono text-xs"
                        />
                    </div>
                </CardContent>
                <CardFooter className="border-t px-6 py-4">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Save className="mr-2 h-4 w-4" /> Guardar Cambios
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
