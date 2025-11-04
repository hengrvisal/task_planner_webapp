export default function Home() {
    return (
        <main className="flex min-h-dvh items-center justify-center p-10">
            <div className="max-w-xl w-full text-center space-y-4">
                <h1 className="text-3xl font-semibold">Day Planner</h1>
                <p className="text-muted-foreground">
                    Next.js + PostGreSQL + Prisma starter. Auth & calendar coming next.
                </p>
                <a 
                    href="/api/health"
                    className="inline-block rounded border px-3 py-2 hover:bg-accent"
                >
                    Health Check
                </a>
            </div>
        </main>
    )
}