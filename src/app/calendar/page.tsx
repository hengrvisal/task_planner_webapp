import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/session"
import { buildLocalDay, localToUtcRange, utcToLocal } from "@/lib/time"
import DayCalendar from "./ui/DayCalendar"
import { addMinutes, format } from "date-fns"

export default async function CalendarPage({
  searchParams,
}: { searchParams: { date?: string } }) {
  const user = await getCurrentUser()
  if (!user?.email) return null
  const dbUser = await prisma.user.findUnique({ where: { email: user.email } })
  if (!dbUser) return null

  const { startLocal, endLocal } = buildLocalDay(searchParams.date)
  const { startUtc, endUtc } = localToUtcRange(startLocal, endLocal)

  const [tasks, sessions, events] = await Promise.all([
    prisma.task.findMany({
      where: { userId: dbUser.id, status: { in: ["TODO", "PLANNED"] } },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      take: 100,
    }),
    prisma.taskSession.findMany({
      where: { userId: dbUser.id, start: { gte: startUtc }, end: { lte: endUtc } },
      include: { task: true },
      orderBy: [{ start: "asc" }]
    }),
    prisma.calendarEvent.findMany({
      where: { userId: dbUser.id, start: { lt: endUtc }, end: { gt: startUtc } },
      orderBy: [{ start: "asc" }]
    })
  ])

  // Map sessions/events to local for rendering
  const localSessions = sessions.map(s => ({
    id: s.id,
    taskId: s.taskId,
    title: s.task.title,
    startLocal: utcToLocal(s.start),
    endLocal: utcToLocal(s.end),
    done: s.done
  }))

  const localEvents = events.map(e => ({
    id: e.id,
    title: e.title,
    startLocal: utcToLocal(e.start),
    endLocal: utcToLocal(e.end),
  }))

  return (
    <main className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          {format(startLocal, "EEE dd MMM yyyy")}
        </h1>
        <a href="/calendar" className="text-sm underline">Today</a>
      </div>
      <DayCalendar
        dayStartLocal={startLocal}
        dayEndLocal={endLocal}
        tasks={tasks.map(t => ({ id: t.id, title: t.title, estimateMin: t.estimateMin }))}
        sessions={localSessions}
        events={localEvents}
      />
    </main>
  )
}
