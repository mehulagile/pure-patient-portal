import Sidebar from "@/components/Sidebar";

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: "var(--color-pure-black)" }}>
      <Sidebar />
      <main className="lg:ml-72 h-screen pt-16 lg:pt-0 flex flex-col">
        {children}
      </main>
    </div>
  );
}
