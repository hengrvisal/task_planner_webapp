// protecting routes

import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function AuthGate({ children }: { children: React.ReactNode }) {
    const session = await getSession()
    if (!session?.user?.email) redirect("/login")
    return <>{children}</>
}