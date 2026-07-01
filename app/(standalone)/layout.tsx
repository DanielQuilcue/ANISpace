export default function StandaloneLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f4f6f9" }}>
      {children}
    </div>
  )
}
