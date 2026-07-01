import TopNav from "@/components/layout/TopNav"
import BottomNav from "@/components/layout/BottomNav"
import AuthGuard from "@/components/auth/AuthGuard"

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen" style={{ backgroundColor: "#ECECEC" }}>
        <TopNav />
        <main className="mt-14 md:mt-20 pb-24 min-h-[calc(100vh-3.5rem)] md:min-h-[calc(100vh-5rem)]">
          {children}
        </main>
        <BottomNav />
      </div>
    </AuthGuard>
  )
}
