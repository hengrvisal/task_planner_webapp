import AuthGate from "@/components/AuthGate"
import { TopNav } from "@/components/TopNav"

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <TopNav />
      {children}
    </AuthGate>
  )
}
