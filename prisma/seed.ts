import { prisma } from "../src/lib/prisma";
import bcrypt from "bcrypt";

async function main() {
    const email = "demo@example.com";
    const passwordHash = await bcrypt.hash("password", 10);

    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            name: "Demo User",
            timeZone: "Australia/Melbourne",
            passwordHash,
        },
    })

    await prisma.task.createMany({
        data: [
            { userId: user.id, title: "Plan MVP scope", priority: "HIGH", estimateMin: 50 },
            { userId: user.id, title: "Write schema & migrations", priority: "HIGH", estimateMin: 30 },
            { userId: user.id, title: "Draft calendar grid", priority: "HIGH", estimateMin: 90 },
        ],
    })

    await prisma.calendarEvent.createMany({
        data: [
            {
                userId: user.id,
                title: "Standup",
                start: new Date(),
                end: new Date(Date.now() + 60 * 60 * 1000),
                allDay: false,
                source: "local",
            },
        ],
    })

    console.log("Seeded user:", email)
}

main().then(() => process.exit(0)).catch((e) => {
    console.error(e)
    process.exit(1)
})