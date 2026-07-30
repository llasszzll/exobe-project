import { PrismaClient } from '../db/generated/client.js'

const prisma = new PrismaClient()

const email = process.argv[2]
if (!email) {
  console.error('Usage: node scripts/set-admin.mjs <email>')
  process.exit(1)
}

const user = await prisma.user.update({
  where: { email },
  data: { role: 'admin' },
})

console.log(`User ${user.email} role updated to: ${user.role}`)
await prisma.$disconnect()
