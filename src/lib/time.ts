import { fromZonedTime, toZonedTime } from "date-fns-tz";

export const TZ = "Australia/Melbourne";

export function localIsoToUtc(localIso: string) {
    return fromZonedTime(localIso, TZ);
}

export function utcToLocal(utc: Date) {
    return toZonedTime(utc, TZ);
}