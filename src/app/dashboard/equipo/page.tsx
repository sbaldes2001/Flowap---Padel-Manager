import { getUsers, deleteUser } from "./actions"
import { ModalNuevoUsuario } from "./components/modal-nuevo-usuario"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, User, Mail, Shield, CheckCircle, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { auth } from "@/lib/auth"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Role } from "@prisma/client"

export default async function EquipoPage() {
    const session = await auth()
    const { data: users } = await getUsers()
    const currentUserId = session?.user?.id

    return (
        <div className="flex flex-col space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">Equipo</h2>
                    <p className="text-slate-500">Gestión de usuarios y accesos del club.</p>
                </div>
                <ModalNuevoUsuario />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {users?.map((user) => (
                    <Card key={user.id} className="relative overflow-hidden group hover:shadow-md transition-all border-slate-200">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <Badge variant="outline" className={user.role === Role.ADMIN ? "bg-sky-50 text-sky-700 border-sky-200" : "bg-slate-50 text-slate-700 border-slate-200"}>
                                {user.role === Role.ADMIN ? "Administrador" : "Staff"}
                            </Badge>
                            {user.activo ? (
                                <CheckCircle className="h-4 w-4 text-emerald-500" />
                            ) : (
                                <XCircle className="h-4 w-4 text-rose-500" />
                            )}
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="flex items-center space-x-4 mb-4">
                                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                                    <User className="h-5 w-5 text-slate-500" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{user.name}</p>
                                    <div className="flex items-center text-xs text-slate-500 mt-0.5">
                                        <Mail className="h-3 w-3 mr-1" />
                                        {user.email}
                                    </div>
                                </div>
                            </div>
                            <div className="text-xs text-slate-400 mb-4 bg-slate-50 p-2 rounded-md">
                                Registrado: {format(new Date(user.createdAt), "d MMM yyyy", { locale: es })}
                            </div>
                            <div className="flex justify-end pt-2 border-t border-slate-100">
                                {user.id !== currentUserId && (
                                    <form action={async () => {
                                        "use server"
                                        await deleteUser(user.id)
                                    }}>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-8 px-2"
                                        >
                                            <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                                        </Button>
                                    </form>
                                )}
                                {user.id === currentUserId && (
                                    <span className="text-xs font-medium text-sky-600 bg-sky-50 py-1 px-3 rounded-full">
                                        Administrador Actual
                                    </span>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
