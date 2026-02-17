import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    // Extra security check beyond middleware
    if (session?.user?.role !== "FLOWAP_ADMIN") {
        redirect("/dashboard")
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
                <div className="container flex h-14 items-center">
                    <div className="mr-4 hidden md:flex">
                        <Link href="/admin" className="mr-6 flex items-center space-x-2">
                            <span className="hidden font-bold sm:inline-block">
                                Flowap Admin
                            </span>
                        </Link>
                        <nav className="flex items-center space-x-6 text-sm font-medium">
                            <Link href="/admin" className="transition-colors hover:text-foreground/80 text-foreground/60">Clubes</Link>
                            <Link href="/admin/users" className="transition-colors hover:text-foreground/80 text-foreground/60">Usuarios</Link>
                        </nav>
                    </div>
                    <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                        <div className="w-full flex-1 md:w-auto md:flex-none">
                            {/* Search could go here */}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{session.user.email}</span>
                            <form
                                action={async () => {
                                    "use server"
                                    const { signOut } = await import("@/lib/auth")
                                    await signOut({ redirectTo: "/login" })
                                }}
                            >
                                <Button variant="ghost" size="sm">Salir</Button>
                            </form>
                        </div>
                    </div>
                </div>
            </header>
            <main className="container py-6">
                {children}
            </main>
        </div>
    )
}
