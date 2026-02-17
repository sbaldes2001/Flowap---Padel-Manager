"use client" // Client component for form handling

import type { FormEvent } from "react"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { AlertCircle, Loader2 } from "lucide-react"

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError("Credenciales inválidas")
            } else {
                router.push("/")
                router.refresh()
            }
        } catch (err) {
            setError("Ocurrió un error al iniciar sesión")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
            <Card className="w-full max-w-md shadow-lg border-slate-200">
                <CardHeader className="space-y-1 flex flex-col items-center pb-2">
                    <div className="w-32 h-32 mb-4 relative">
                        <img
                            src="/fp-logo.png"
                            alt="Flowap Padel Manager"
                            className="object-contain w-full h-full"
                        />
                    </div>
                    <CardTitle className="text-2xl font-bold text-center text-slate-900">Bienvenido</CardTitle>
                    <CardDescription className="text-center text-slate-500">
                        Ingresa tus credenciales para acceder al sistema
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="bg-rose-50 border border-rose-200 text-rose-600 text-sm p-3 rounded-md flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                <p>{error}</p>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-700">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@flowap.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                                className="bg-white border-slate-300 focus:border-sky-500 focus:ring-sky-500 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-slate-700">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                                className="bg-white border-slate-300 focus:border-sky-500 focus:ring-sky-500 transition-all"
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="pt-2 pb-6">
                        <Button className="w-full bg-sky-500 hover:bg-sky-600 text-white shadow-md shadow-sky-500/20 transition-all font-semibold tracking-wide" type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Ingresar
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
