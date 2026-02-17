import { Button } from "@/components/ui/button"
import { logout } from "@/lib/auth/actions"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"

export const Header = async () => {
    const session = await auth()
    const clubId = session?.user?.clubId
    let clubName = "Dashboard"

    if (clubId) {
        const club = await prisma.club.findUnique({
            where: { id: clubId },
            select: { nombre: true }
        })
        if (club) {
            clubName = club.nombre
        }
    }

    return (
        <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
            <div className="flex h-16 items-center px-6">
                {/* Club Name Display */}
                <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                    {clubName}
                </h2>

                <div className="ml-auto flex items-center space-x-4">
                    <div className="flex flex-col items-end mr-2">
                        <span className="text-sm font-medium text-slate-900">Admin User</span>
                        <span className="text-xs text-slate-500">Administrador</span>
                    </div>
                    <form action={logout}>
                        <Button variant="ghost" size="sm" className="text-slate-500 hover:text-rose-600 hover:bg-rose-50">Salir</Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
