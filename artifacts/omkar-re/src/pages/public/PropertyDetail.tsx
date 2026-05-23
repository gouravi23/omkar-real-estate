import { useParams, Link } from "wouter";
import { useGetProperty, useSubmitInquiry } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MapPin, BedDouble, Bath, SquareSquare, Check, ArrowLeft, Loader2, Phone, Play } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatPrice, formatArea } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyMap } from "@/components/PropertyMap";

const inquirySchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Valid phone number required"),
  message: z.string().min(10, "Please provide some details about your inquiry"),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

export default function PropertyDetail() {
  const { id } = useParams();
  const { data: property, isLoading } = useGetProperty(id || "");
  const submitInquiry = useSubmitInquiry();

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "I am interested in this property and would like to arrange a private viewing.",
    }
  });

  const onSubmit = (data: InquiryFormValues) => {
    submitInquiry.mutate({
      data: {
        ...data,
        propertyId: id,
      }
    }, {
      onSuccess: () => {
        toast.success("Inquiry Sent", {
          description: "Our senior partner will contact you shortly."
        });
        form.reset();
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-8 w-1/3 bg-card rounded-none" />
        <Skeleton className="h-[60vh] w-full bg-card rounded-none" />
        <div className="grid grid-cols-3 gap-8">
          <Skeleton className="col-span-2 h-64 bg-card rounded-none" />
          <Skeleton className="col-span-1 h-96 bg-card rounded-none" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="font-serif text-3xl mb-4">Property Not Found</h2>
        <Button asChild variant="outline" className="rounded-none">
          <Link href="/properties">Return to Portfolio</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="border-b border-border bg-card/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/properties" className="inline-flex items-center text-sm uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Portfolio
          </Link>
          <div className="flex gap-2">
            <span className="bg-primary text-primary-foreground px-3 py-1 text-xs uppercase tracking-wider">{property.listingType}</span>
            <span className="border border-border text-foreground px-3 py-1 text-xs uppercase tracking-wider bg-background">{property.status}</span>
          </div>
        </div>
      </div>

      {/* Hero — Video cover or image gallery */}
      <div className="w-full h-[50vh] md:h-[70vh] border-b border-border bg-black relative overflow-hidden">
        {property.videoUrl ? (
          <>
            <video
              src={property.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
              poster={property.images?.[0] || undefined}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 flex items-center gap-2 bg-black/60 backdrop-blur text-white px-3 py-1.5 text-xs uppercase tracking-widest border border-white/20">
              <Play className="w-3.5 h-3.5 fill-white" />
              Video Tour
            </div>
          </>
        ) : property.images && property.images.length > 0 ? (
          <div className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar">
            {property.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`${property.title} - ${idx + 1}`}
                className="w-full md:w-auto h-full object-cover flex-shrink-0 snap-center md:flex-1"
              />
            ))}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground uppercase tracking-widest">
            No Media Available
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Header Details */}
            <div>
              <div className="flex items-center gap-2 text-primary mb-4">
                <MapPin className="w-4 h-4" />
                <span className="uppercase tracking-widest text-sm font-medium">{property.location}, {property.city}</span>
              </div>
              <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-6 leading-tight">{property.title}</h1>
              <div className="text-3xl text-primary font-medium">{formatPrice(property.price)}</div>
            </div>

            {/* Quick Specs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-border">
              <div className="flex flex-col gap-2">
                <BedDouble className="w-6 h-6 text-muted-foreground" />
                <span className="font-medium text-foreground">{property.bhk} Bedrooms</span>
              </div>
              <div className="flex flex-col gap-2">
                <Bath className="w-6 h-6 text-muted-foreground" />
                <span className="font-medium text-foreground">{property.bathrooms} Bathrooms</span>
              </div>
              <div className="flex flex-col gap-2">
                <SquareSquare className="w-6 h-6 text-muted-foreground" />
                <span className="font-medium text-foreground">{formatArea(property.area)}</span>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Type</span>
                <span className="font-medium text-foreground">{property.propertyType}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-serif text-2xl text-foreground mb-6">About this Property</h3>
              <div className="prose prose-invert max-w-none text-muted-foreground font-light leading-relaxed whitespace-pre-wrap">
                {property.description}
              </div>
            </div>

            {/* Property Video */}
            {property.videoUrl && (
              <div>
                <h3 className="font-serif text-2xl text-foreground mb-6">Property Video</h3>
                <div className="border border-border bg-black overflow-hidden">
                  <video
                    src={property.videoUrl}
                    controls
                    className="w-full max-h-[60vh] object-contain"
                    poster={property.images?.[0]}
                  />
                </div>
              </div>
            )}

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div>
                <h3 className="font-serif text-2xl text-foreground mb-6">Premium Amenities</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                  {property.amenities.map((amenity, i) => (
                    <div key={i} className="flex items-center gap-3 text-muted-foreground">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span className="font-light">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location / Map */}
            <div>
              <h3 className="font-serif text-2xl text-foreground mb-6">Location</h3>
              {property.lat && property.lng ? (
                <>
                  <div className="aspect-video w-full border border-border overflow-hidden">
                    <PropertyMap
                      lat={property.lat}
                      lng={property.lng}
                      title={property.title}
                      approximate
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 uppercase tracking-widest text-center">
                    Location is approximate. Exact address provided to verified clients.
                  </p>
                </>
              ) : (
                <div className="aspect-video w-full border border-border bg-card flex flex-col items-center justify-center gap-3 text-muted-foreground">
                  <MapPin className="w-8 h-8 opacity-40" />
                  <p className="text-sm uppercase tracking-widest">Map location not set for this property</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Inquiry Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-card border border-border p-8">
              <h3 className="font-serif text-2xl text-foreground mb-2">Register Interest</h3>
              <p className="text-muted-foreground font-light text-sm mb-8">
                Connect with our advisory team to arrange a private viewing or request the full information memorandum.
              </p>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">Full Name</Label>
                  <Input id="name" className="rounded-none bg-background border-border" {...form.register("name")} />
                  {form.formState.errors.name && <span className="text-destructive text-xs">{form.formState.errors.name.message}</span>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">Email Address</Label>
                  <Input id="email" type="email" className="rounded-none bg-background border-border" {...form.register("email")} />
                  {form.formState.errors.email && <span className="text-destructive text-xs">{form.formState.errors.email.message}</span>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs uppercase tracking-wider text-muted-foreground">Phone Number</Label>
                  <Input id="phone" type="tel" className="rounded-none bg-background border-border" {...form.register("phone")} />
                  {form.formState.errors.phone && <span className="text-destructive text-xs">{form.formState.errors.phone.message}</span>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-xs uppercase tracking-wider text-muted-foreground">Message</Label>
                  <Textarea id="message" rows={4} className="rounded-none bg-background border-border resize-none" {...form.register("message")} />
                  {form.formState.errors.message && <span className="text-destructive text-xs">{form.formState.errors.message.message}</span>}
                </div>

                <Button type="submit" className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 uppercase tracking-widest h-12" disabled={submitInquiry.isPending}>
                  {submitInquiry.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Request Details"}
                </Button>
                
                <div className="pt-6 border-t border-border mt-6 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4">Or speak to a partner directly</p>
                  <a href="tel:+919702121223" className="inline-flex items-center text-foreground hover:text-primary transition-colors">
                    <Phone className="w-4 h-4 mr-2" />
                    +91 97021 21223
                  </a>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
