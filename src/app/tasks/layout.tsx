// basic tasks CRUD (server actions for speed)
import AuthGate from "@/components/AuthGate";
import { TopNav } from "@/components/TopNav";

export default function TasksLayout({ children }: {children: React.ReactNode }) {
    return (
        <AuthGate>
            <TopNav />
            <div className="max-w-3xl mx-auto p-4">{children}</div>
        </AuthGate>
    )
}