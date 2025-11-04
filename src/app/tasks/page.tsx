// src/app/tasks/page.tsx
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/session"
import { createTask, deleteTask } from "./actions"

export default async function TasksPage() {
  const user = await getCurrentUser()
  if (!user?.email) return null
  const dbUser = await prisma.user.findUnique({ where: { email: user.email } })
  if (!dbUser) return null

  const tasks = await prisma.task.findMany({
    where: { userId: dbUser.id },
    orderBy: [{ createdAt: "desc" }]
  })

  return (
    <main className="space-y-6">
      <section className="rounded border p-4 space-y-3">
        <h2 className="text-lg font-semibold">New Task</h2>
        <form action={createTask} className="flex flex-wrap items-end gap-2">
          <input
            name="title"
            placeholder="Task title"
            className="min-w-56 flex-1 rounded border px-3 py-2"
            required
          />
          <input
            name="estimateMin"
            type="number"
            min={5}
            step={5}
            defaultValue={25}
            className="w-28 rounded border px-3 py-2"
          />
          <select name="priority" defaultValue="MEDIUM" className="rounded border px-3 py-2">
            <option>LOW</option>
            <option>MEDIUM</option>
            <option>HIGH</option>
            <option>URGENT</option>
          </select>
          <button className="rounded bg-black text-white px-3 py-2">Add</button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Your Tasks</h2>
        <ul className="divide-y rounded border">
          {tasks.map(t => (
            <li key={t.id} className="flex items-center justify-between p-3">
              <div className="space-x-2">
                <span className="font-medium">{t.title}</span>
                <span className="text-xs text-gray-500">{t.priority}</span>
                <span className="text-xs text-gray-500">{t.estimateMin}m</span>
              </div>
              <form action={async () => { "use server"; await deleteTask(t.id) }}>
                <button className="rounded border px-2 py-1 text-sm hover:bg-gray-50">Delete</button>
              </form>
            </li>
          ))}
          {tasks.length === 0 && (
            <li className="p-3 text-sm text-gray-500">No tasks yet.</li>
          )}
        </ul>
      </section>
    </main>
  )
}
