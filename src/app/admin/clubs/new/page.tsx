"use client"

import { createClub } from "../../actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"

function SubmitButton() {
    const { pending } = useFormStatus()
    return <Button type="submit" disabled={pending}>{pending ? "Creando..." : "Crear Club"}</Button>
}

export default function NewClubPage() {
    return (
        <div className="flex justify-center">
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Nuevo Club</CardTitle>
                    <CardDescription>Crea un nuevo tenant y su administrador principal.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={async (formData) => {
                        const res = await createClub(formData)
                        if (res?.error) {
                            toast.error(res.error)
                        } else {
                            toast.success("Club creado exitosamente")
                        }
                    }} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nombre del Club</Label>
                            <Input name="nombre" placeholder="ej. Padel Center" required />
                        </div>
                        <div className="space-y-2">
                            <Label>Slug (URL)</Label>
                            <Input name="slug" placeholder="padel-center" required />
                            <p className="text-xs text-muted-foreground">URL amigable, sin espacios.</p>
                        </div>

                        <div className="my-4 border-t pt-4">
                            <h3 className="mb-2 font-medium">Administrador del Club</h3>
                            <div className="space-y-2">
                                <Label>Nombre Completo</Label>
                                <Input name="nombreAdmin" placeholder="Juan Perez" required />
                            </div>
                            <div className="space-y-2 mt-2">
                                <Label>Email</Label>
                                <Input name="emailAdmin" type="email" placeholder="juan@club.com" required />
                            </div>
                            <div className="space-y-2 mt-2">
                                <Label>Contraseña Inicial</Label>
                                <Input name="passwordAdmin" type="password" required />
                            </div>
                        </div>

                        <SubmitButton />
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
