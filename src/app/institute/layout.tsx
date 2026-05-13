import Sidebar from "@/components/Sidebar";

export default function InstituteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto bg-background">
        <div className="w-full max-w-7xl mx-auto p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
