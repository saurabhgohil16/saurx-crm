import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting DB column alter...");
  try {
    // 1. Modify column to remove AUTO_INCREMENT
    await prisma.$executeRawUnsafe(`ALTER TABLE Client MODIFY callNumber INT NOT NULL DEFAULT 1`);
    console.log("Successfully removed AUTO_INCREMENT from callNumber column.");
  } catch (err) {
    console.log("Error modifying column:", err);
  }

  try {
    // 2. Drop old unique index if exists
    await prisma.$executeRawUnsafe(`DROP INDEX Client_callNumber_key ON Client`);
    console.log("Successfully dropped Client_callNumber_key index.");
  } catch (err) {
    console.log("Note on index drop:", err);
  }

  console.log("Done DB column alter script.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
