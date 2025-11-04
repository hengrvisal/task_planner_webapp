// Login UI
"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const res = await signIn("credentials", {
      email, password, redirect: false,
    })
    if (res?.ok) router.push("/tasks")
    else setError("Invalid email or password")
  }

  return (
    <main className="mx-auto max-w-sm p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          className="w-full rounded border px-3 py-2"
          type="email" placeholder="you@example.com"
          value={email} onChange={e=>setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded border px-3 py-2"
          type="password" placeholder="••••••••"
          value={password} onChange={e=>setPassword(e.target.value)}
          required
        />
        <button className="w-full rounded bg-black text-white py-2">Sign in</button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
      <p className="text-sm">
        No account? <Link href="/register" className="underline">Create one</Link>
      </p>
    </main>
  )
}
