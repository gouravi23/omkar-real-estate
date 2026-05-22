import { Link } from "wouter";
import { useGetFeaturedProperties, useGetPropertyStats } from "@workspace/api-client-react";
import { ArrowRight, Building, Key, Shield, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProperties();
  const { data: stats } = useGetPropertyStats();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-background/60 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1600607687931-5701d6fc3e61?auto=format&fit=crop&q=80&w=2070" 
            alt="Luxury Mansion" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto mt-20">
          <p className="text-primary font-medium tracking-[0.2em] uppercase mb-4 text-sm md:text-base">MUMBAI'S PREMIER BROKERAGE</p>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-foreground mb-8 leading-[1.1]">
            Elevating Luxury <br />Real Estate
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Discover the most exclusive addresses in the city. Unhurried, prestigious, and entirely bespoke.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto uppercase tracking-widest px-8">
              <Link href="/properties">Explore Portfolio</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-none border-foreground text-foreground hover:bg-foreground hover:text-background w-full sm:w-auto uppercase tracking-widest px-8">
              <Link href="/contact">Private Consultation</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Intro / Stats */}
      <section className="py-24 bg-card border-y border-border relative">
        {/* Subtle noise texture */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-serif text-3xl md:text-5xl mb-6 text-foreground leading-tight">Where discretion meets distinction.</h2>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed font-light">
                For over a decade, Omkar Real Estate has been the quiet force behind Mumbai's most significant property transactions. We don't just sell homes; we curate lifestyles for those who demand nothing less than extraordinary.
              </p>
              <Link href="/about" className="inline-flex items-center text-primary uppercase tracking-widest text-sm font-medium hover:opacity-80 transition-opacity">
                Our Heritage <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-2 gap-8 lg:pl-12">
              <div className="border-l border-primary/30 pl-6">
                <div className="font-serif text-4xl text-primary mb-2">{stats?.total || "50"}+</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Exclusive Listings</div>
              </div>
              <div className="border-l border-primary/30 pl-6">
                <div className="font-serif text-4xl text-primary mb-2">₹10Cr+</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Avg. Transaction</div>
              </div>
              <div className="border-l border-primary/30 pl-6">
                <div className="font-serif text-4xl text-primary mb-2">100%</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Discretion</div>
              </div>
              <div className="border-l border-primary/30 pl-6">
                <div className="font-serif text-4xl text-primary mb-2">15</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Years Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <p className="text-primary tracking-[0.2em] uppercase text-sm mb-4">Curated Selection</p>
              <h2 className="font-serif text-4xl md:text-5xl text-foreground">Featured Portfolio</h2>
            </div>
            <Button asChild variant="ghost" className="rounded-none text-primary hover:text-primary hover:bg-primary/10 uppercase tracking-widest">
              <Link href="/properties">View All <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => <Skeleton key={i} className="aspect-[4/5] bg-card rounded-none" />)}
            </div>
          ) : featured && featured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.slice(0, 3).map((property) => (
                <Link key={property.id} href={`/properties/${property.id}`} className="group block relative overflow-hidden bg-card border border-border transition-colors hover:border-primary/50">
                  <div className="aspect-[4/5] overflow-hidden relative">
                    {property.images?.[0] ? (
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <Building className="w-12 h-12 text-muted-foreground opacity-20" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-background/90 backdrop-blur px-3 py-1 text-xs uppercase tracking-wider text-primary border border-primary/20">
                      {property.listingType}
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-3 uppercase tracking-wider">
                      <MapPin className="w-4 h-4 text-primary" />
                      {property.location}, {property.city}
                    </div>
                    <h3 className="font-serif text-2xl text-foreground mb-4 group-hover:text-primary transition-colors line-clamp-1">{property.title}</h3>
                    <div className="flex justify-between items-center border-t border-border pt-4">
                      <span className="font-medium text-foreground">{formatPrice(property.price)}</span>
                      <span className="text-muted-foreground text-sm uppercase tracking-wider">{property.bhk} BHK • {property.propertyType}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card border border-border">
              <p className="text-muted-foreground font-light">No featured properties available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Services */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl text-foreground mb-4">Bespoke Services</h2>
            <p className="text-muted-foreground font-light">Tailored real estate solutions for the discerning individual.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 border border-border bg-background hover:border-primary/50 transition-colors">
              <Key className="w-10 h-10 text-primary mb-6" />
              <h3 className="font-serif text-2xl text-foreground mb-4">Acquisitions</h3>
              <p className="text-muted-foreground font-light leading-relaxed">
                We identify and secure off-market trophies and prime developments that align perfectly with your investment and lifestyle goals.
              </p>
            </div>
            <div className="p-8 border border-border bg-background hover:border-primary/50 transition-colors">
              <Building className="w-10 h-10 text-primary mb-6" />
              <h3 className="font-serif text-2xl text-foreground mb-4">Sales & Marketing</h3>
              <p className="text-muted-foreground font-light leading-relaxed">
                Strategic positioning of your luxury asset to our private network of UHNW individuals, ensuring maximum value with minimum exposure.
              </p>
            </div>
            <div className="p-8 border border-border bg-background hover:border-primary/50 transition-colors">
              <Shield className="w-10 h-10 text-primary mb-6" />
              <h3 className="font-serif text-2xl text-foreground mb-4">Advisory</h3>
              <p className="text-muted-foreground font-light leading-relaxed">
                Confidential portfolio analysis, market intelligence, and legal structuring advice for complex real estate holdings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/10 z-0" />
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <h2 className="font-serif text-4xl md:text-5xl text-foreground mb-6">Ready to find your masterpiece?</h2>
          <p className="text-muted-foreground text-lg mb-10 font-light">
            Connect with our senior partners for a confidential discussion about your real estate requirements.
          </p>
          <Button asChild size="lg" className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 uppercase tracking-widest px-10">
            <Link href="/contact">Schedule Consultation</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
