import { prisma } from "@/lib/db/prisma"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default async function AdminDashboardPage() {
    const clubs = await prisma.club.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            _count: {
                select: { users: true, canchas: true }
            }
        }
    })

    const stateColors = {
        PILOT: "bg-blue-100 text-blue-800",
        ACTIVE: "bg-green-100 text-green-800",
        SUSPENDED: "bg-red-100 text-red-800",
        BLOCKED: "bg-gray-100 text-gray-800"
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Gestión de Clubes</h1>
                    <p className="text-muted-foreground">Administra los clubes registrados en la plataforma.</p>
                </div>
                <Link href="/admin/clubs/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Nuevo Club
                    </Button>
                </Link>
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Usuarios</TableHead>
                            <TableHead>Canchas</TableHead>
                            <TableHead>Creado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {clubs.map((club) => (
                            <TableRow key={club.id}>
                                <TableCell className="font-medium">
                                    {club.nombre}
                                    <div className="text-xs text-muted-foreground">{club.slug}</div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={stateColors[club.estado] || ""}>
                                        {club.estado}
                                    </Badge>
                                </TableCell>
                                <TableCell>{club._count.users}</TableCell>
                                <TableCell>{club._count.canchas}</TableCell>
                                <TableCell>{format(club.createdAt, "dd MMM yyyy", { locale: es })}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={`/admin/clubs/${club.id}`}>Ver Detalle</Link>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {clubs.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    No hay clubes registrados.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
