// register UI

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    })
    if (res.ok) router.push("/login")
    else {
      const data = await res.json().catch(()=>({ error: "Failed" }))
      setError(data.error ?? "Registration failed")
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full rounded border px-3 py-2" placeholder="Name"
          value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" type="email" placeholder="you@example.com"
          value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="w-full rounded border px-3 py-2" type="password" placeholder="••••••••"
          value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="w-full rounded bg-black text-white py-2">Register</button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  )
}