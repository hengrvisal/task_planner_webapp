// protecting routes

"use client"

import { signOut } from "next-auth/react"
import Link from "next/link"

export function TopNav() {
    return (
        <nav className="flex items-center justify-between border-b px-4 py-2">
            <div className="space-x-4">
                <Link href="/tasks" className="hover:underline">Tasks</Link>
                <Link href="/calendar" className="hover:underline">Calendar</Link>
            </div>
            <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="rounded border px-3 py-1"
            >
                Sign out
            </button>
        </nav>
    )
}