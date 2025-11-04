"use client"

import { DndContext, DragStartEvent, DragEndEvent } from "@dnd-kit/core"
import { useMemo, useState } from "react"
import { eachHourOfInterval, addMinutes, differenceInMinutes, format } from "date-fns"
import { TZ, localIsoToUtc } from "@/lib/time"
import { createSession, deleteSession, toggleDone, updateSession } from "../actions"

type Task = { id: string; title: string; estimateMin: number }
type Session = { id: string; taskId: string; title: string; startLocal: Date; endLocal: Date; done: boolean }
type EventBlock = { id: string; title: string; startLocal: Date; endLocal: Date }

function HourLines({
    dayStartLocal,
    dayEndLocal,
    topFor,
  }: {
    dayStartLocal: Date
    dayEndLocal: Date
    topFor: (d: Date) => number
  }) {
    const hours = eachHourOfInterval({ start: dayStartLocal, end: dayEndLocal })
    return (
      <div className="absolute inset-0 pointer-events-none">
        {hours.map((h, i) => (
          <div key={i}>
            {/* thicker hour line */}
            <div
              className="absolute left-0 right-0 border-t border-gray-300 dark:border-gray-600"
              style={{ top: `${topFor(h)}%` }}
            />
            {/* time label */}
            <div
              className="absolute -translate-y-1/2 left-1 text-[10px] font-mono text-gray-600 dark:text-gray-300 bg-black/0"
              style={{ top: `${topFor(h)}%` }}
            >
              {format(h, "HH:00")}
            </div>
          </div>
        ))}
      </div>
    )
  }

export default function DayCalendar(props: {
  dayStartLocal: Date
  dayEndLocal: Date
  tasks: Task[]
  sessions: Session[]
  events: EventBlock[]
}) {
  const { dayStartLocal, dayEndLocal, tasks, sessions, events } = props

  // 15-min grid
  const slots = useMemo(() => {
    const arr: Date[] = []
    let t = new Date(dayStartLocal)
    while (t < dayEndLocal) {
      arr.push(new Date(t))
      t = addMinutes(t, 15)
    }
    return arr
  }, [dayStartLocal, dayEndLocal])

  // Drag state
  const [dragTask, setDragTask] = useState<Task | null>(null)
  const minutesTotal = differenceInMinutes(dayEndLocal, dayStartLocal)

  function topFor(d: Date) {
    return (differenceInMinutes(d, dayStartLocal) / minutesTotal) * 100
  }
  function heightFor(start: Date, end: Date) {
    return (differenceInMinutes(end, start) / minutesTotal) * 100
  }

  async function onGridDrop(e: React.MouseEvent, slot: Date) {
    if (!dragTask) return
    const startLocal = slot
    const endLocal = addMinutes(startLocal, Math.max(15, Math.round(dragTask.estimateMin / 15) * 15))
    // Convert to UTC ISO strings
    const startUtc = localIsoToUtc(startLocal.toISOString()).toISOString()
    const endUtc = localIsoToUtc(endLocal.toISOString()).toISOString()
    await createSession({ taskId: dragTask.id, startUtc, endUtc })
  }

  function nearestSlot(d: Date) {
    const m = differenceInMinutes(d, dayStartLocal)
    const snapped = Math.round(m / 15) * 15
    return addMinutes(dayStartLocal, snapped)
  }

  async function onSessionDrag(session: Session, deltaY: number, heightPx: number, gridHeightPx: number) {
    // translate pixel delta into minutes
    const minutePerPx = differenceInMinutes(dayEndLocal, dayStartLocal) / gridHeightPx
    const deltaMin = Math.round(deltaY * minutePerPx / 15) * 15
    const newStart = addMinutes(session.startLocal, deltaMin)
    const duration = differenceInMinutes(session.endLocal, session.startLocal)
    const newEnd = addMinutes(newStart, duration)
    const startUtc = localIsoToUtc(newStart.toISOString()).toISOString()
    const endUtc = localIsoToUtc(newEnd.toISOString()).toISOString()
    await updateSession({ sessionId: session.id, startUtc, endUtc })
  }

  async function onSessionResize(session: Session, deltaY: number, gridHeightPx: number) {
    const minutePerPx = differenceInMinutes(dayEndLocal, dayStartLocal) / gridHeightPx
    const deltaMin = Math.round(deltaY * minutePerPx / 15) * 15
    const newEnd = addMinutes(session.endLocal, deltaMin)
    const startUtc = localIsoToUtc(session.startLocal.toISOString()).toISOString()
    const endUtc = localIsoToUtc(newEnd.toISOString()).toISOString()
    await updateSession({ sessionId: session.id, startUtc, endUtc })
  }

  return (
    <div className="grid grid-cols-[280px_1fr] gap-4">
      {/* Unscheduled tasks */}
      <aside className="rounded border p-3">
        <h2 className="mb-2 font-semibold">Unscheduled Tasks</h2>
        <ul className="space-y-2">
          {tasks.map(t => (
            <li
              key={t.id}
              draggable
              onDragStart={() => setDragTask(t)}
              onDragEnd={() => setDragTask(null)}
              className="cursor-grab rounded border px-3 py-2 text-sm hover:bg-gray-50"
              title="Drag onto the calendar"
            >
              <div className="font-medium">{t.title}</div>
              <div className="text-xs text-gray-500">{t.estimateMin} min</div>
            </li>
          ))}
          {tasks.length === 0 && <li className="text-sm text-gray-500">All clear 🎉</li>}
        </ul>
        <p className="mt-3 text-xs text-gray-500">Tip: drag a task to a time slot to create a session.</p>
      </aside>

      {/* Day grid */}
      <section
        data-grid
        className="relative rounded border overflow-hidden bg-[color:var(--cal-bg,transparent)]"
        // responsive height (adjust as you like)
        style={{
          height: "1000px",
          // minor 15-min lines (1px) using repeating gradient
          // light theme: gray-200 lines; dark theme: gray-700 lines (tweak as needed)
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(128,128,128,0.25) 0 1px, transparent 1px 15px)",
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
          const y = e.clientY - rect.top
          const gridH = rect.height
          const minutePerPx = differenceInMinutes(dayEndLocal, dayStartLocal) / gridH
          const minutesFromTop = Math.round((y * minutePerPx) / 15) * 15
          const slot = addMinutes(dayStartLocal, minutesFromTop)
          onGridDrop(e, slot)
        }}
      >
        {/* hourly labels + thicker lines */}
        <HourLines
          dayStartLocal={dayStartLocal}
          dayEndLocal={dayEndLocal}
          topFor={topFor}
        />

        {/* busy events */}
        <div className="absolute inset-0 pointer-events-none">
          {events.map(ev => (
            <div
              key={ev.id}
              className="absolute left-[5%] w-[90%] rounded bg-gray-100/80 dark:bg-gray-800/70 text-gray-800 dark:text-gray-100 text-xs px-2 py-1"
              style={{
                top: `${topFor(ev.startLocal)}%`,
                height: `${heightFor(ev.startLocal, ev.endLocal)}%`,
              }}
              title={`${format(ev.startLocal, "HH:mm")}–${format(ev.endLocal, "HH:mm")}`}
            >
              {ev.title}
            </div>
          ))}
        </div>

        {/* sessions */}
        <DraggableLayer
          sessions={sessions}
          topFor={topFor}
          heightFor={heightFor}
          onMove={onSessionDrag}
          onResize={onSessionResize}
        />
      </section>

    </div>
  )
}

/** lightweight draggable/resize UI without extra libs */
function DraggableLayer(props: {
  sessions: Session[]
  topFor: (d: Date) => number
  heightFor: (s: Date, e: Date) => number
  onMove: (s: Session, deltaY: number, heightPx: number, gridHeightPx: number) => Promise<void>
  onResize: (s: Session, deltaY: number, gridHeightPx: number) => Promise<void>
}) {
  const { sessions, topFor, heightFor, onMove, onResize } = props
  const [dragState, setDragState] = useState<{ id: string; startY: number; startTop: number } | null>(null)
  const [resizeState, setResizeState] = useState<{ id: string; startY: number } | null>(null)

  return (
    <div className="absolute inset-0">
      {sessions.map(s => (
        <div
          key={s.id}
          className={`group absolute left-[15%] w-[70%] rounded border px-2 py-1 text-xs 
            bg-white/95 dark:bg-neutral-900/90 border-neutral-300 dark:border-neutral-700 
            shadow-sm ${s.done ? "opacity-60 line-through" : ""}`}
          style={{
            top: `${topFor(s.startLocal)}%`,
            height: `${heightFor(s.startLocal, s.endLocal)}%`,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="font-medium truncate" title={s.title}>
              {s.title}
            </div>
            <div className="space-x-1 opacity-0 group-hover:opacity-100 transition">
              <button
                className="rounded border px-1"
                onClick={async () => toggleDone(s.id, !s.done)}
                title="Toggle done"
              >✓</button>
              <button
                className="rounded border px-1"
                onClick={async () => deleteSession(s.id)}
                title="Delete"
              >🗑</button>
            </div>
          </div>

          {/* drag handle (move) */}
          <div
            className="absolute inset-0 cursor-move"
            onMouseDown={(e) => setDragState({ id: s.id, startY: e.clientY, startTop: e.currentTarget.getBoundingClientRect().top })}
          />

          {/* resize handle (bottom) */}
          <div
            className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize bg-black/5"
            onMouseDown={(e) => setResizeState({ id: s.id, startY: e.clientY })}
          />

          {/* mouse listeners on window */}
          {dragState?.id === s.id && (
            <WindowDrag
              onEnd={async (dy, containerH) => {
                setDragState(null)
                const grid = (e: any) => (document.querySelector("[data-grid]") as HTMLDivElement)
                const gridEl = document.querySelector("section.relative.rounded.border.p-0.overflow-hidden") as HTMLDivElement
                const h = gridEl?.clientHeight ?? containerH
                await onMove(s, dy, 0, h)
              }}
            />
          )}
          {resizeState?.id === s.id && (
            <WindowDrag
              onEnd={async (dy, containerH) => {
                setResizeState(null)
                const gridEl = document.querySelector("section.relative.rounded.border.p-0.overflow-hidden") as HTMLDivElement
                const h = gridEl?.clientHeight ?? containerH
                await onResize(s, dy, h)
              }}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function WindowDrag({ onEnd }: { onEnd: (deltaY: number, containerH: number) => void }) {
  const [start, setStart] = useState<{ y: number; } | null>(null)

  function onDown(e: MouseEvent) { if (!start) setStart({ y: e.clientY }) }
  function onUp(e: MouseEvent) {
    if (!start) return
    const dy = e.clientY - start.y
    onEnd(dy, (document.body as HTMLBodyElement).clientHeight)
    cleanup()
  }
  function cleanup() {
    window.removeEventListener("mouseup", onUp)
    window.removeEventListener("mousedown", onDown)
  }

  // attach once
  useState(() => {
    window.addEventListener("mousedown", onDown, { once: true })
    window.addEventListener("mouseup", onUp, { once: true })
    return () => cleanup()
  })

  return null
}
