import { Link, useLocation } from "wouter";
import { useGetAdminMe, useAdminLogout } from "@workspace/api-client-react";
import { useEffect } from "react";
import { Building2, LayoutDashboard, MessageSquare, LogOut, Loader2, Menu, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const { data: admin, isLoading, isError } = useGetAdminMe({
    query: {
      retry: false,
      queryKey: ["admin-me"]
    }
  });

  const logout = useAdminLogout();

  useEffect(() => {
    if (isError) {
      setLocation("/admin/login");
    }
  }, [isError, setLocation]);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        window.localStorage.removeItem("omkar_admin_token");
        setLocation("/admin/login");
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  const NavLinks = () => (
    <>
      <Link href="/admin" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
      <Link href="/admin/properties" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <Building2 className="h-4 w-4" />
        Properties
      </Link>
      <Link href="/admin/inquiries" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <MessageSquare className="h-4 w-4" />
        Inquiries
      </Link>
      <Link href="/admin/settings" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <Settings className="h-4 w-4" />
        Settings
      </Link>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="p-6 border-b border-border">
          <h1 className="font-serif text-xl text-primary tracking-wide">OMKAR <span className="text-foreground">ADMIN</span></h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavLinks />
        </nav>
        <div className="p-4 border-t border-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header - Mobile */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card">
          <h1 className="font-serif text-lg text-primary tracking-wide">OMKAR</h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-card border-r border-border p-0 flex flex-col">
              <div className="p-6 border-b border-border">
                <h1 className="font-serif text-xl text-primary tracking-wide">OMKAR <span className="text-foreground">ADMIN</span></h1>
              </div>
              <nav className="flex-1 px-4 py-6 space-y-2">
                <NavLinks />
              </nav>
              <div className="p-4 border-t border-border">
                <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
