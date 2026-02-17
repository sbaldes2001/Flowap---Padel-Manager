"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Check, ChevronsUpDown, Loader2, Plus, ShoppingCart, Trash2 } from "lucide-react"
import { getProductos, registrarVenta } from "../ventas-actions"
import { toast } from "sonner"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, formatCurrency } from "@/lib/utils"

export function NuevaVentaModal() {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [productos, setProductos] = useState<any[]>([])
    const [carrito, setCarrito] = useState<{ producto: any, cantidad: number }[]>([])
    const [medioPago, setMedioPago] = useState("EFECTIVO")
    const [openCombobox, setOpenCombobox] = useState(false)
    const [value, setValue] = useState("")

    // Cargar productos al abrir
    useEffect(() => {
        if (open) {
            getProductos().then(res => {
                if (res.success) setProductos(res.data)
            })
        }
    }, [open])

    const agregarAlCarrito = (producto: any) => {
        if (!producto || producto.stockActual <= 0) return

        setCarrito(prev => {
            const existente = prev.find(item => item.producto.id === producto.id)
            if (existente) {
                return prev.map(item =>
                    item.producto.id === producto.id
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                )
            }
            return [...prev, { producto, cantidad: 1 }]
        })
        setOpenCombobox(false)
        setValue("")
    }

    const removerDelCarrito = (productoId: string) => {
        setCarrito(prev => prev.filter(item => item.producto.id !== productoId))
    }

    const total = carrito.reduce((acc, item) => acc + (Number(item.producto.precioVenta) * item.cantidad), 0)

    async function handleVenta() {
        if (carrito.length === 0) return
        setIsLoading(true)

        const items = carrito.map(item => ({
            productoId: item.producto.id,
            cantidad: item.cantidad,
            precioUnitario: Number(item.producto.precioVenta)
        }))

        const result = await registrarVenta(items, medioPago as any, total)

        setIsLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success("Venta registrada")
            setCarrito([])
            setOpen(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Nueva Venta
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Punto de Venta</DialogTitle>
                    <DialogDescription>
                        Seleccione productos y registre el cobro.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 h-[400px]">
                    {/* Selección de Productos (Combobox) */}
                    <div className="flex flex-col gap-4">
                        <Label className="font-semibold">Buscar Producto</Label>
                        <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openCombobox}
                                    className="w-full justify-between"
                                >
                                    {value
                                        ? productos.find((p) => p.nombre === value)?.nombre
                                        : "Seleccionar producto..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[300px] p-0">
                                <Command>
                                    <CommandInput placeholder="Buscar producto..." />
                                    <CommandList>
                                        <CommandEmpty>No encontrado.</CommandEmpty>
                                        <CommandGroup>
                                            {productos.map((producto) => (
                                                <CommandItem
                                                    key={producto.id}
                                                    value={producto.nombre}
                                                    onSelect={(currentValue) => {
                                                        setValue(currentValue === value ? "" : currentValue)
                                                        agregarAlCarrito(producto)
                                                    }}
                                                    disabled={producto.stockActual <= 0}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            value === producto.nombre ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    <div className="flex flex-col">
                                                        <span>{producto.nombre}</span>
                                                        <span className="text-xs text-muted-foreground">{formatCurrency(producto.precioVenta)} • Stock: {producto.stockActual}</span>
                                                    </div>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>

                        <div className="rounded-md bg-muted/30 p-4 text-sm text-muted-foreground flex-1">
                            <p>ℹ️ Use el buscador para encontrar productos rápidamente.</p>
                            <p className="mt-2">Los productos sin stock aparecerán deshabilitados.</p>
                        </div>
                    </div>

                    {/* Carrito */}
                    <div className="flex flex-col border rounded-md p-4 bg-background shadow-inner h-full">
                        <Label className="mb-2 font-semibold flex justify-between">
                            <span>Carrito de Compras</span>
                            <span>{carrito.length} items</span>
                        </Label>
                        <ScrollArea className="flex-1 pr-2 h-0">
                            <div className="space-y-2">
                                {carrito.map(item => (
                                    <div key={item.producto.id} className="flex justify-between items-center text-sm border-b pb-2">
                                        <div className="flex flex-col">
                                            <span className="font-medium">{item.producto.nombre}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {item.cantidad} x {formatCurrency(item.producto.precioVenta)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">
                                                {formatCurrency(item.cantidad * item.producto.precioVenta)}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 text-red-500 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => removerDelCarrito(item.producto.id)}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {carrito.length === 0 && (
                                    <div className="text-center text-muted-foreground py-10 text-sm">
                                        Carrito vacío
                                    </div>
                                )}
                            </div>
                        </ScrollArea>

                        <div className="mt-4 space-y-4 pt-4 border-t shrink-0">
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Total a cobrar:</span>
                                <span>{formatCurrency(total)}</span>
                            </div>

                            <div className="grid gap-2">
                                <Label>Medio de Pago</Label>
                                <Select value={medioPago} onValueChange={setMedioPago}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="EFECTIVO">Efectivo</SelectItem>
                                        <SelectItem value="TRANSFERENCIA">Transferencia</SelectItem>
                                        <SelectItem value="DEBITO">Débito</SelectItem>
                                        <SelectItem value="CREDITO">Crédito</SelectItem>
                                        <SelectItem value="MERCADOPAGO">MercadoPago</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Button
                                className="w-full"
                                size="lg"
                                onClick={handleVenta}
                                disabled={carrito.length === 0 || isLoading}
                            >
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Cobrar {formatCurrency(total)}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
