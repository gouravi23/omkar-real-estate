import { Shield, Target, Trophy, Users } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-card border-b border-border">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h1 className="font-serif text-5xl md:text-6xl text-foreground mb-8">The Benchmark for Luxury.</h1>
          <p className="text-xl text-muted-foreground font-light leading-relaxed">
            Founded on the principles of absolute discretion, unmatched market intelligence, and uncompromising service, Omkar Estate Agency has quietly become Mumbai's most trusted advisor for high-net-worth property transactions.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="aspect-[3/4] bg-card border border-border relative overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2070" 
                alt="Luxury Interior" 
                className="w-full h-full object-cover grayscale opacity-80 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-primary/10 mix-blend-overlay"></div>
            </div>
            
            <div className="space-y-8">
              <div>
                <p className="text-primary tracking-[0.2em] uppercase text-sm mb-4">Our Heritage</p>
                <h2 className="font-serif text-4xl text-foreground">A Legacy of Trust</h2>
              </div>
              
              <div className="space-y-6 text-muted-foreground font-light leading-relaxed">
                <p>
                  We operate in a tier of the market where standard brokerage models fall short. Our clients—industrialists, generational families, and corporate leaders—require an advisory firm that operates with the rigor of a private bank.
                </p>
                <p>
                  At Omkar Estate Agency, we limit the number of clients we represent to ensure dedicated, senior-partner-led service. We handle the entire lifecycle of luxury real estate: from discreet off-market acquisitions and bespoke marketing campaigns to complex legal structuring and negotiations.
                </p>
                <p>
                  We do not chase volume. We execute perfection.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-border">
                <div>
                  <div className="font-serif text-4xl text-foreground mb-2">₹500Cr+</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Annual Transaction Volume</div>
                </div>
                <div>
                  <div className="font-serif text-4xl text-foreground mb-2">100%</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Confidentiality Maintained</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl text-foreground">The Omkar Standard</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full border border-primary flex items-center justify-center text-primary mb-6">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground">Absolute Discretion</h3>
              <p className="text-muted-foreground font-light text-sm leading-relaxed">
                We safeguard our clients' privacy rigorously. Many of our most significant transactions never reach the public domain.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full border border-primary flex items-center justify-center text-primary mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground">Surgical Precision</h3>
              <p className="text-muted-foreground font-light text-sm leading-relaxed">
                We don't show you everything. We show you exactly what fits your ultra-specific criteria, saving you invaluable time.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full border border-primary flex items-center justify-center text-primary mb-6">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground">Trophy Assets</h3>
              <p className="text-muted-foreground font-light text-sm leading-relaxed">
                Exclusive access to Mumbai's finest penthouses, heritage bungalows, and limited-edition developments.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full border border-primary flex items-center justify-center text-primary mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground">Partner-Led Service</h3>
              <p className="text-muted-foreground font-light text-sm leading-relaxed">
                No junior agents. Every transaction is personally overseen by a senior partner with decades of local market mastery.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
