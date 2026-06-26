import { PrismaClient } from '../db/generated/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})

const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({ adapter })

async function main() {
  const email = process.argv[2]
  if (!email) {
    console.error('Usage: npx ts-node scripts/set-admin.ts <email>')
    process.exit(1)
  }

  const user = await prisma.user.update({
    where: { email },
    data: { role: 'admin' },
  })

  console.log(`User ${user.email} role updated to: ${user.role}`)
  await prisma.$disconnect()
}

main()
