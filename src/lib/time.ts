import { fromZonedTime, toZonedTime, formatInTimeZone } from "date-fns-tz"
import {
  addMinutes,
  differenceInMinutes,
  startOfDay,
  setHours,
  setMinutes,
  setSeconds,
  isBefore,
  isAfter,
  max as dfMax,
  min as dfMin
} from "date-fns"

export const TZ = "Australia/Melbourne"

export function localIsoToUtc(localIso: string) {
  return fromZonedTime(localIso, TZ)
}

export function utcToLocal(utc: Date) {
  return toZonedTime(utc, TZ)
}

export function fmtLocal(utc: Date, pattern = "EEE dd MMM yyyy HH:mm") {
  return formatInTimeZone(utc, TZ, pattern)
}

export function buildLocalDay(dateStr?: string) {
  // dateStr like "2025-11-05"; default today (Melbourne)
  const nowLocal = utcToLocal(new Date())
  const base = dateStr ? new Date(dateStr + "T00:00:00") : startOfDay(nowLocal)
  // 06:00–22:00 local UI window
  const startLocal = setSeconds(setMinutes(setHours(base, 6), 0), 0)
  const endLocal = setSeconds(setMinutes(setHours(base, 22), 0), 0)
  return { startLocal, endLocal }
}

export function localToUtcRange(startLocal: Date, endLocal: Date) {
  return {
    startUtc: fromZonedTime(startLocal, TZ),
    endUtc: fromZonedTime(endLocal, TZ),
  }
}

export function clampInterval(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  const start = dfMax([aStart, bStart])
  const end = dfMin([aEnd, bEnd])
  return isBefore(start, end) ? { start, end } : null
}

export function minutesBetween(a: Date, b: Date) {
  return differenceInMinutes(b, a)
}

export function addM(d: Date, m: number) {
  return addMinutes(d, m)
}
