import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface StatsCardProps {
    title: string
    value: string
    description?: string
    icon: LucideIcon
    trend?: {
        value: number
        label: string
        positive?: boolean
    }
    variant?: "default" | "primary" | "dark"
    className?: string
}

export function StatsCard({ title, value, description, icon: Icon, trend, variant = "default", className }: StatsCardProps) {
    const getVariantStyles = () => {
        switch (variant) {
            case "primary":
                return "bg-gradient-to-br from-sky-500 to-sky-600 text-white border-none shadow-lg shadow-sky-500/20"
            case "dark":
                return "bg-slate-800 text-white border-none"
            default:
                return "bg-white text-slate-800 border-slate-200 shadow-sm"
        }
    }

    return (
        <Card className={cn("overflow-hidden relative transition-all hover:shadow-md", getVariantStyles(), className)}>
            <div className="absolute top-1/2 -translate-y-1/2 right-4 opacity-10">
                <Icon className="w-20 h-20" />
            </div>
            <CardContent className="p-6 relative z-10">
                <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                        <p className={cn("text-xs font-bold uppercase tracking-wider", variant === "default" ? "text-slate-500" : "text-white/80")}>
                            {title}
                        </p>
                        {variant === "default" && <div className="p-2 bg-slate-100 rounded-lg"><Icon className="w-4 h-4 text-slate-600" /></div>}
                    </div>

                    <h3 className="text-3xl font-extrabold tracking-tight mt-1">{value}</h3>

                    {description && (
                        <p className={cn("text-xs mt-1 font-medium", variant === "default" ? "text-slate-400" : "text-white/70")}>
                            {description}
                        </p>
                    )}

                    {trend && (
                        <div className={cn("flex items-center mt-3 text-xs font-bold",
                            variant === "default"
                                ? (trend.positive ? "text-emerald-600" : "text-rose-600")
                                : "text-white"
                        )}>
                            <span className={cn("flex items-center px-1.5 py-0.5 rounded text-[10px]",
                                variant === "default"
                                    ? (trend.positive ? "bg-emerald-100" : "bg-rose-100")
                                    : "bg-white/20"
                            )}>
                                {trend.positive ? "↑" : "↓"} {Math.abs(trend.value)}%
                            </span>
                            <span className={cn("ml-2 opacity-80", variant === "default" ? "text-slate-500" : "text-white/80")}>
                                {trend.label}
                            </span>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
