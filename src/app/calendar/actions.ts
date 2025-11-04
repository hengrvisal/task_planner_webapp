"use server"

import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/session"
import { revalidatePath } from "next/cache"

export async function createSession(input: {
  taskId: string
  startUtc: string
  endUtc: string
}) {
  const user = await getCurrentUser()
  if (!user?.email) throw new Error("Unauthorized")
  const dbUser = await prisma.user.findUnique({ where: { email: user.email } })
  if (!dbUser) throw new Error("User not found")

  const { taskId, startUtc, endUtc } = input

  await prisma.taskSession.create({
    data: {
      userId: dbUser.id,
      taskId,
      start: new Date(startUtc),
      end: new Date(endUtc),
    }
  })

  // optionally set task -> PLANNED
  await prisma.task.update({
    where: { id: taskId, userId: dbUser.id },
    data: { status: "PLANNED" }
  })

  revalidatePath("/calendar")
}

export async function updateSession(input: {
  sessionId: string
  startUtc: string
  endUtc: string
}) {
  const user = await getCurrentUser()
  if (!user?.email) throw new Error("Unauthorized")
  const dbUser = await prisma.user.findUnique({ where: { email: user.email } })
  if (!dbUser) throw new Error("User not found")

  const { sessionId, startUtc, endUtc } = input

  await prisma.taskSession.update({
    where: { id: sessionId },
    data: { start: new Date(startUtc), end: new Date(endUtc) }
  })
  revalidatePath("/calendar")
}

export async function toggleDone(sessionId: string, done: boolean) {
  const user = await getCurrentUser()
  if (!user?.email) throw new Error("Unauthorized")
  await prisma.taskSession.update({
    where: { id: sessionId },
    data: { done }
  })
  revalidatePath("/calendar")
}

export async function deleteSession(sessionId: string) {
  const user = await getCurrentUser()
  if (!user?.email) throw new Error("Unauthorized")
  await prisma.taskSession.delete({ where: { id: sessionId } })
  revalidatePath("/calendar")
}
