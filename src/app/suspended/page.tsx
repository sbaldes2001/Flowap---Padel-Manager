import { signOut } from "@/lib/auth"
import { Button } from "@/components/ui/button"

export default function SuspendedPage() {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-50">
            <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-10 shadow-lg text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                    <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                    Suscripción Suspendida
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                    Tu club se encuentra en estado suspendido. Por favor, contacta a soport para regularizar tu situación.
                </p>
                <div className="mt-8">
                    <form
                        action={async () => {
                            "use server"
                            await signOut({ redirectTo: "/login" })
                        }}
                    >
                        <Button className="w-full" variant="outline">
                            Cerrar Sesión
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
