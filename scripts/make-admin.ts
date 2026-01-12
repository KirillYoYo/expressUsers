import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const email = process.argv[2]; // email передаём из командной строки

    if (!email) {
        console.error("Usage: ts-node scripts/make-admin.ts <email>");
        process.exit(1);
    }

    const user = await prisma.user.update({
        where: { email },
        data: { role: "ADMIN" },
    });

    console.log("User promoted to ADMIN:", { id: user.id, email: user.email, role: user.role });
}

main()
    .catch((err) => {
        console.error("Failed to promote user:", err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });