const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
    console.log('Checking products...')
    const count = await prisma.producto.count()
    console.log(`Total items found: ${count}`)

    const allProducts = await prisma.producto.findMany()
    console.log('List of products:', allProducts)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
