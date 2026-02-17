import { getClubSettings } from "./actions"
import { ClubForm } from "./components/club-form"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Role } from "@prisma/client"

export default async function ConfiguracionPage() {
    const session = await auth()

    // Double check permissions
    if (session?.user?.role !== Role.CLUB_ADMIN && session?.user?.role !== Role.FLOWAP_ADMIN) {
        redirect("/dashboard")
    }

    const { data: club } = await getClubSettings()

    if (!club) {
        return <div>Error al cargar la configuración.</div>
    }

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-800">Configuración</h2>
                <p className="text-slate-500">Administra los detalles de tu club.</p>
            </div>

            <ClubForm initialData={club} />
        </div>
    )
}
