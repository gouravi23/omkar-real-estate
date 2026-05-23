import { useState } from "react";
import { Link } from "wouter";
import { useListProperties } from "@workspace/api-client-react";
import { MapPin, Search, Play } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { ListPropertiesListingType } from "@workspace/api-client-react";

export default function Properties() {
  const [search, setSearch] = useState("");
  const [listingType, setListingType] = useState<ListPropertiesListingType | "all" | undefined>(undefined);
  const [propertyType, setPropertyType] = useState<string>("");
  
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { data, isLoading } = useListProperties({
    search: debouncedSearch || undefined,
    listingType: listingType === "all" ? undefined : listingType,
    propertyType: propertyType === "all" ? undefined : propertyType,
    limit: 20
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedSearch(search);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header Banner */}
      <div className="bg-card border-b border-border py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">Portfolio</h1>
          <p className="text-muted-foreground uppercase tracking-widest text-sm">Discover Unrivaled Elegance</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="border-b border-border bg-background sticky top-20 z-40">
        <div className="container mx-auto px-4 py-4">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search by location, title..." 
                className="pl-10 rounded-none bg-card border-border h-12"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <Select value={listingType || "all"} onValueChange={(v) => setListingType(v as any)}>
              <SelectTrigger className="w-full md:w-48 rounded-none bg-card border-border h-12 uppercase tracking-wider text-xs">
                <SelectValue placeholder="Purpose" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="all">All Purposes</SelectItem>
                <SelectItem value="buy">Buy</SelectItem>
                <SelectItem value="rent">Rent</SelectItem>
                <SelectItem value="lease">Lease</SelectItem>
              </SelectContent>
            </Select>

            <Select value={propertyType || "all"} onValueChange={setPropertyType}>
              <SelectTrigger className="w-full md:w-48 rounded-none bg-card border-border h-12 uppercase tracking-wider text-xs">
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Apartment">Apartment</SelectItem>
                <SelectItem value="Penthouse">Penthouse</SelectItem>
                <SelectItem value="Villa">Villa</SelectItem>
                <SelectItem value="Bungalow">Bungalow</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" className="rounded-none bg-primary text-primary-foreground h-12 px-8 uppercase tracking-widest text-xs">
              Search
            </Button>
          </form>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="container mx-auto px-4 py-12 flex-1">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/3] w-full rounded-none bg-card" />
                <Skeleton className="h-6 w-3/4 bg-card" />
                <Skeleton className="h-4 w-1/2 bg-card" />
              </div>
            ))}
          </div>
        ) : data?.properties.length === 0 ? (
          <div className="text-center py-32">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-card mb-6 border border-border">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-serif text-2xl text-foreground mb-2">No properties found</h3>
            <p className="text-muted-foreground font-light max-w-md mx-auto">
              We couldn't find any properties matching your current criteria. Try adjusting your filters or contact us for off-market opportunities.
            </p>
            <Button variant="outline" className="mt-8 rounded-none border-primary text-primary uppercase tracking-widest" onClick={() => {
              setSearch("");
              setDebouncedSearch("");
              setListingType(undefined);
              setPropertyType("");
            }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8 text-muted-foreground text-sm uppercase tracking-wider">
              Showing {data?.total} Exclusive {data?.total === 1 ? 'Listing' : 'Listings'}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data?.properties.map((property) => (
                <Link key={property.id} href={`/properties/${property.id}`} className="group block relative bg-card border border-border hover:border-primary/50 transition-colors">
                  <div className="aspect-[4/3] overflow-hidden relative">
                    {property.videoUrl ? (
                      <>
                        <video
                          src={property.videoUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          poster={property.images?.[0] || undefined}
                        />
                        <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-black/60 backdrop-blur text-white px-2.5 py-1 text-[10px] uppercase tracking-wider">
                          <Play className="w-3 h-3 fill-white" />
                          Video Tour
                        </div>
                      </>
                    ) : property.images?.[0] ? (
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground uppercase text-xs tracking-widest">
                        Image Unavailable
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-background/90 backdrop-blur px-3 py-1 text-xs uppercase tracking-wider text-foreground border border-border">
                      {property.propertyType}
                    </div>
                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 text-xs uppercase tracking-wider">
                      {property.listingType}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-3">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="uppercase tracking-wider text-xs">{property.location}, {property.city}</span>
                    </div>

                    <h3 className="font-serif text-xl text-foreground mb-4 line-clamp-1 group-hover:text-primary transition-colors">
                      {property.title}
                    </h3>

                    <div className="grid grid-cols-3 gap-4 border-y border-border/50 py-4 mb-4">
                      <div className="text-center border-r border-border/50">
                        <div className="text-foreground font-medium">{property.bhk}</div>
                        <div className="text-muted-foreground text-[10px] uppercase tracking-wider mt-1">Beds</div>
                      </div>
                      <div className="text-center border-r border-border/50">
                        <div className="text-foreground font-medium">{property.bathrooms}</div>
                        <div className="text-muted-foreground text-[10px] uppercase tracking-wider mt-1">Baths</div>
                      </div>
                      <div className="text-center">
                        <div className="text-foreground font-medium">{property.area}</div>
                        <div className="text-muted-foreground text-[10px] uppercase tracking-wider mt-1">Sq.Ft</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-primary font-medium text-lg">
                        {formatPrice(property.price)}
                      </div>
                      <div className="text-xs uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
                        View Details &rarr;
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            
            {/* Pagination placeholder if needed later, right now assuming infinite scroll or simple list */}
            {data && data.totalPages > 1 && (
              <div className="mt-16 flex justify-center">
                <Button variant="outline" className="rounded-none border-border text-foreground uppercase tracking-widest">
                  Load More
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
