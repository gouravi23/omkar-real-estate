import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl tracking-widest text-primary hover:opacity-80 transition-opacity">
            OMKAR <span className="text-foreground">ESTATE AGENCY</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/properties" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
              Properties
            </Link>
            <Link href="/about" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
              About
            </Link>
            <Link href="/contact" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/admin/login" className="hidden md:inline-flex text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors border border-border/50 px-3 py-1.5">
              Admin
            </Link>
            <Button asChild variant="outline" className="hidden md:inline-flex border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-none">
              <Link href="/contact">Enquire Now</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-20">
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-2">
              <h2 className="font-serif text-2xl tracking-widest text-primary mb-6">OMKAR</h2>
              <p className="text-muted-foreground leading-relaxed max-w-sm">
                Mumbai's premier luxury real estate broker. Unhurried, prestigious, and confident. The definitive destination for the city's elite.
              </p>
            </div>

            <div>
              <h3 className="text-foreground font-medium uppercase tracking-wider mb-6">Explore</h3>
              <ul className="space-y-4 text-muted-foreground">
                <li><Link href="/properties" className="hover:text-primary transition-colors">All Properties</Link></li>
                <li><Link href="/properties?listingType=buy" className="hover:text-primary transition-colors">Buy</Link></li>
                <li><Link href="/properties?listingType=rent" className="hover:text-primary transition-colors">Rent</Link></li>
                <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-foreground font-medium uppercase tracking-wider mb-6">Contact</h3>
              <ul className="space-y-4 text-muted-foreground">
                <li>Mumbai</li>
                <li>harishmokari999@gmail.com</li>
                <li>+91 97021 21223</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-16 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Omkar Estate Agency. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <Link href="/admin/login" className="hover:text-primary transition-colors">Admin Portal</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/919702121223"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
        aria-label="Contact on WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
