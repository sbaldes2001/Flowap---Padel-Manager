const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
})

async function main() {
    console.log('🔄 Iniciando diagnóstico de DB...')

    try {
        // 1. Check connection
        console.log('1. Verificando conexión...')
        await prisma.$connect()
        console.log('✅ Conexión exitosa.')

        // 2. Count existing
        const count = await prisma.producto.count()
        console.log(`📊 Productos actuales: ${count}`)

        // 3. Try to create one product manually
        console.log('3. Intentando cerrar producto de prueba...')
        const nuevo = await prisma.producto.create({
            data: {
                nombre: `TEST_PRODUCT_${Date.now()}`,
                categoria: 'OTRO',
                precioVenta: 100,
                stockActual: 10
            }
        })
        console.log('✅ Producto creado:', nuevo)

        // 4. Verify again
        const countAfter = await prisma.producto.count()
        console.log(`📊 Productos tras creación: ${countAfter}`)

    } catch (error) {
        console.error('❌ ERROR GRAVE:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
