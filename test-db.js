require('dotenv').config();
console.log('DB URL Length:', process.env.DATABASE_URL ? process.env.DATABASE_URL.length : 'undefined');
console.log('DB URL Start:', process.env.DATABASE_URL ? process.env.DATABASE_URL.substring(0, 10) : 'undefined');

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        await prisma.$connect();
        console.log('✅ Connected to database successfully!');
    } catch (e) {
        console.error('❌ Connection failed:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
