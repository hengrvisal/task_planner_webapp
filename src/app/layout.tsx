// src/app/layout.tsx
import "./globals.css"
import Link from "next/link"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b p-3">
          <div className="mx-auto max-w-5xl flex items-center justify-between">
            <Link href="/" className="font-semibold">Day Planner</Link>
            <nav className="space-x-4 text-sm">
              <Link href="/login" className="hover:underline">Login</Link>
              <Link href="/register" className="hover:underline">Register</Link>
            </nav>
          </div>
        </header>
        <div className="mx-auto max-w-5xl p-4">{children}</div>
      </body>
    </html>
    )
}
