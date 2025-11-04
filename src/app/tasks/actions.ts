// basic tasks crud

"use server"

import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/session"
import { revalidatePath} from "next/cache"

export async function createTask(formData: FormData) {
    const user = await getCurrentUser()
    if (!user?.email) throw new Error("Unauthorized")
    const dbUser = await prisma.user.findUnique({ where: { email: user.email } })
    if (!dbUser) throw new Error("User not found")

    const title = String(formData.get("title") ?? "").trim()
    const estimateMin = Number(formData.get("estimateMin") ?? 25)
    const priority = String(formData.get("priority") ?? "MEDIUM")

    if (!title) throw new Error("Title required")

    await prisma.task.create({
        data: {
            userId: dbUser.id,
            title,
            estimateMin: Number.isFinite(estimateMin) ? estimateMin : 25,
            priority: priority as any
        }
    })

    revalidatePath("/tasks")
}

export async function deleteTask(id: string) {
    const user = await getCurrentUser()
    if (!user?.email) throw new Error("unauthorized")
    const dbUser = await prisma.user.findUnique({ where: { email: user.email } })
    if (!dbUser) throw new Error ("User not found")

    await prisma.task.delete({
        where: { id, userId: dbUser.id }
    })
    revalidatePath("/tasks")
}

