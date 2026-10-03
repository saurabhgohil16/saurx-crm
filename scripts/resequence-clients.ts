import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Customer ID (callNumber) re-sequencing...");

  const shops = await prisma.shop.findMany({ select: { id: true, name: true } });
  let totalUpdated = 0;

  for (const shop of shops) {
    const clients = await prisma.client.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (clients.length > 0) {
      console.log(`Updating ${clients.length} clients for shop: ${shop.name}...`);
      for (let i = 0; i < clients.length; i++) {
        await prisma.$executeRawUnsafe(
          `UPDATE Client SET callNumber = ${i + 1} WHERE id = '${clients[i].id}'`
        );
      }
      totalUpdated += clients.length;
    }
  }

  // Handle orphan clients without shopId
  const orphanClients = await prisma.client.findMany({
    where: { shopId: null },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  if (orphanClients.length > 0) {
    console.log(`Updating ${orphanClients.length} orphan clients...`);
    for (let i = 0; i < orphanClients.length; i++) {
      await prisma.$executeRawUnsafe(
        `UPDATE Client SET callNumber = ${i + 1} WHERE id = '${orphanClients[i].id}'`
      );
    }
    totalUpdated += orphanClients.length;
  }

  console.log(`SUCCESS! Re-sequenced ${totalUpdated} total customer records to start from 1 to N!`);
}

main()
  .catch((e) => {
    console.error("Re-sequencing failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
