import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'
import { randomUUID } from 'crypto'
import { PARAMETERS } from '../src/shared/parameters/parameters.constants.js'

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
  const prisma = new PrismaClient({ adapter })

  console.log('Seeding parameters...')

  for (const group of Object.values(PARAMETERS)) {
    const parent = await prisma.parameter.upsert({
      where: { code: group.code },
      create: {
        id: randomUUID(),
        code: group.code,
        description: group.description,
      },
      update: {
        description: group.description,
      },
    })

    console.log(`  ✔ ${parent.code}`)

    for (const child of Object.values(group.children)) {
      await prisma.parameter.upsert({
        where: { code: child.code },
        create: {
          id: randomUUID(),
          code: child.code,
          description: child.description,
          parentId: parent.id,
        },
        update: {
          description: child.description,
          parentId: parent.id,
        },
      })

      console.log(`      ↳ ${child.code}`)
    }
  }

  await prisma.$disconnect()
  console.log('Seeding complete.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
