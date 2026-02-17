"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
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

interface PlayerSelectProps {
    jugadores: { id: string; nombre: string }[]
    name?: string
    value?: string
    onValueChange?: (value: string) => void
    defaultValue?: string
    placeholder?: string
}

export function PlayerSelect({
    jugadores,
    name,
    value: controlledValue,
    onValueChange,
    defaultValue,
    placeholder = "Seleccionar jugador..."
}: PlayerSelectProps) {
    const [open, setOpen] = React.useState(false)
    const [internalValue, setInternalValue] = React.useState(defaultValue || "")

    const isControlled = controlledValue !== undefined
    const value = isControlled ? controlledValue : internalValue

    // Sync internal state if defaultValue changes (for reset)
    React.useEffect(() => {
        if (!isControlled && defaultValue !== undefined) {
            setInternalValue(defaultValue)
        }
    }, [defaultValue, isControlled])

    const handleSelect = (currentValue: string) => {
        const newValue = currentValue === value ? "" : currentValue
        if (!isControlled) {
            setInternalValue(newValue)
        }
        if (onValueChange) {
            onValueChange(newValue)
        }
        setOpen(false)
    }

    const selectedPlayer = jugadores.find((j) => j.id === value)

    return (
        <div className="w-full">
            <input type="hidden" name={name} value={value} />
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between font-normal"
                    >
                        {value && value !== "none"
                            ? selectedPlayer?.nombre || "Jugador no encontrado"
                            : <span className="text-muted-foreground">{placeholder}</span>}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Buscar jugador..." />
                        <CommandList>
                            <CommandEmpty>No se encontró jugador.</CommandEmpty>
                            <CommandGroup>
                                <CommandItem
                                    value="none"
                                    onSelect={() => {
                                        handleSelect("")
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value === "" || value === "none" ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    Sin jugador
                                </CommandItem>
                                {jugadores.map((jugador) => (
                                    <CommandItem
                                        key={jugador.id}
                                        value={jugador.nombre} // Search by name
                                        onSelect={() => handleSelect(jugador.id)}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                value === jugador.id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {jugador.nombre}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}
