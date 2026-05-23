import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useCreateProperty, 
  useUpdateProperty, 
  useAdminGetProperty 
} from "@workspace/api-client-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, ArrowLeft, MapPin, LocateFixed } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { VideoUploader } from "@/components/admin/VideoUploader";
import { PropertyMap } from "@/components/PropertyMap";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea"; 
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PropertyInputListingType } from "@workspace/api-client-react";

const propertySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().min(1, "Price must be greater than 0"),
  location: z.string().min(1, "Location is required"),
  city: z.string().min(1, "City is required"),
  propertyType: z.string().min(1, "Property type is required"),
  listingType: z.enum(["buy", "rent", "lease"]),
  bhk: z.coerce.number().min(0, "BHK is required"),
  bathrooms: z.coerce.number().min(0, "Bathrooms is required"),
  area: z.coerce.number().min(1, "Area is required"),
  amenities: z.string(),
  featured: z.boolean().default(false),
});

type PropertyFormValues = z.infer<typeof propertySchema>;

export default function AdminPropertyForm() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const id = params.id;
  const isEdit = !!id && id !== "new";

  const { data: property, isLoading: isFetching } = useAdminGetProperty(id || "", {
    query: { enabled: isEdit, queryKey: ["admin-property", id] }
  });

  const createMutation = useCreateProperty();
  const updateMutation = useUpdateProperty();

  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [geocoding, setGeocoding] = useState(false);

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      location: "",
      city: "Mumbai",
      propertyType: "Apartment",
      listingType: "buy" as PropertyInputListingType,
      bhk: 0,
      bathrooms: 0,
      area: 0,
      amenities: "",
      featured: false,
    }
  });

  const initializedRef = useRef(false);

  useEffect(() => {
    if (isEdit && property && !initializedRef.current) {
      initializedRef.current = true;
      form.reset({
        title: property.title,
        description: property.description,
        price: property.price,
        location: property.location,
        city: property.city,
        propertyType: property.propertyType,
        listingType: property.listingType,
        bhk: property.bhk,
        bathrooms: property.bathrooms,
        area: property.area,
        amenities: property.amenities.join(", "),
        featured: property.featured,
      });
      setImages(property.images);
      setVideoUrl(property.videoUrl ?? null);
      setLat(property.lat ?? null);
      setLng(property.lng ?? null);
    }
  }, [isEdit, property, form]);

  const onSubmit = (data: PropertyFormValues) => {
    const payload = {
      ...data,
      amenities: data.amenities.split(",").map(s => s.trim()).filter(Boolean),
      images,
      videoUrl: videoUrl ?? undefined,
      lat: lat ?? undefined,
      lng: lng ?? undefined,
    };

    if (isEdit && id) {
      updateMutation.mutate({ id, data: payload }, {
        onSuccess: () => {
          toast.success("Property updated");
          setLocation("/admin/properties");
        }
      });
    } else {
      createMutation.mutate({ data: payload }, {
        onSuccess: () => {
          toast.success("Property created");
          setLocation("/admin/properties");
        }
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const geocode = async () => {
    const location = form.getValues("location");
    const city = form.getValues("city");
    if (!location && !city) {
      toast.error("Enter a location or city first");
      return;
    }
    setGeocoding(true);
    try {
      const query = encodeURIComponent(`${location}, ${city}, India`);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (!data?.length) {
        toast.error("Location not found — try a more specific address");
        return;
      }
      setLat(parseFloat(data[0].lat));
      setLng(parseFloat(data[0].lon));
      toast.success("Location found on map");
    } catch {
      toast.error("Geocoding failed — check your connection");
    } finally {
      setGeocoding(false);
    }
  };

  if (isEdit && isFetching) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" className="rounded-none" onClick={() => setLocation("/admin/properties")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="font-serif text-3xl text-foreground">{isEdit ? "Edit Property" : "Add Property"}</h1>
          <p className="text-muted-foreground">{isEdit ? "Update listing details" : "Create a new listing"}</p>
        </div>
      </div>

      <div className="bg-card border border-border p-6 sm:p-8">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title" className="uppercase text-xs tracking-wider text-muted-foreground">Title</Label>
              <Input id="title" className="rounded-none bg-background" {...form.register("title")} />
              {form.formState.errors.title && <p className="text-destructive text-sm">{form.formState.errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="uppercase text-xs tracking-wider text-muted-foreground">Price (INR)</Label>
              <Input id="price" type="number" className="rounded-none bg-background" {...form.register("price")} />
              {form.formState.errors.price && <p className="text-destructive text-sm">{form.formState.errors.price.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="listingType" className="uppercase text-xs tracking-wider text-muted-foreground">Listing Type</Label>
              <Select onValueChange={(val) => form.setValue("listingType", val as any)} defaultValue={form.getValues("listingType")}>
                <SelectTrigger className="rounded-none bg-background">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="lease">Lease</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="propertyType" className="uppercase text-xs tracking-wider text-muted-foreground">Property Type</Label>
              <Select onValueChange={(val) => form.setValue("propertyType", val)} defaultValue={form.getValues("propertyType")}>
                <SelectTrigger className="rounded-none bg-background">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  <SelectItem value="Apartment">Apartment</SelectItem>
                  <SelectItem value="Penthouse">Penthouse</SelectItem>
                  <SelectItem value="Villa">Villa</SelectItem>
                  <SelectItem value="Duplex">Duplex</SelectItem>
                  <SelectItem value="Bungalow">Bungalow</SelectItem>
                  <SelectItem value="Plot">Plot</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="area" className="uppercase text-xs tracking-wider text-muted-foreground">Area (sq.ft)</Label>
              <Input id="area" type="number" className="rounded-none bg-background" {...form.register("area")} />
              {form.formState.errors.area && <p className="text-destructive text-sm">{form.formState.errors.area.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bhk" className="uppercase text-xs tracking-wider text-muted-foreground">BHK</Label>
              <Input id="bhk" type="number" className="rounded-none bg-background" {...form.register("bhk")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bathrooms" className="uppercase text-xs tracking-wider text-muted-foreground">Bathrooms</Label>
              <Input id="bathrooms" type="number" className="rounded-none bg-background" {...form.register("bathrooms")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city" className="uppercase text-xs tracking-wider text-muted-foreground">City</Label>
              <Input id="city" className="rounded-none bg-background" {...form.register("city")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="uppercase text-xs tracking-wider text-muted-foreground">Location / Area Name</Label>
              <Input id="location" className="rounded-none bg-background" {...form.register("location")} />
            </div>

            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <Label className="uppercase text-xs tracking-wider text-muted-foreground">Map Location</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-none h-8 text-xs uppercase tracking-wider gap-1.5"
                  onClick={geocode}
                  disabled={geocoding}
                >
                  {geocoding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
                  {geocoding ? "Finding…" : "Find on Map"}
                </Button>
              </div>
              {lat && lng ? (
                <div className="space-y-2">
                  <div className="h-56 border border-border overflow-hidden">
                    <PropertyMap lat={lat} lng={lng} title={form.getValues("title") || "Property"} approximate />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-primary" />
                      {lat.toFixed(5)}, {lng.toFixed(5)}
                    </p>
                    <button
                      type="button"
                      onClick={() => { setLat(null); setLng(null); }}
                      className="text-xs text-muted-foreground hover:text-destructive underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-20 border border-dashed border-border flex items-center justify-center gap-2 text-muted-foreground text-sm">
                  <MapPin className="w-4 h-4 opacity-40" />
                  <span>Click "Find on Map" after filling in the location & city</span>
                </div>
              )}
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description" className="uppercase text-xs tracking-wider text-muted-foreground">Description</Label>
              <Textarea id="description" rows={5} className="rounded-none bg-background" {...form.register("description")} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="amenities" className="uppercase text-xs tracking-wider text-muted-foreground">Amenities (comma separated)</Label>
              <Input id="amenities" placeholder="e.g. Swimming Pool, Gym, 24x7 Security" className="rounded-none bg-background" {...form.register("amenities")} />
            </div>

            <div className="space-y-3 md:col-span-2">
              <Label className="uppercase text-xs tracking-wider text-muted-foreground">Property Images</Label>
              <ImageUploader value={images} onChange={setImages} />
            </div>

            <div className="space-y-3 md:col-span-2">
              <Label className="uppercase text-xs tracking-wider text-muted-foreground">Cover Video <span className="text-muted-foreground font-normal normal-case">(optional · replaces cover image · also shown as property walkthrough · MP4, MOV, WEBM · max 200 MB)</span></Label>
              <VideoUploader value={videoUrl} onChange={setVideoUrl} />
            </div>

            <div className="flex items-center space-x-2 md:col-span-2 mt-2">
              <input
                type="checkbox"
                id="featured"
                className="w-4 h-4 rounded-none border-border bg-background text-primary focus:ring-primary"
                {...form.register("featured")}
              />
              <Label htmlFor="featured" className="text-sm font-medium">Feature this property on the homepage</Label>
            </div>
          </div>

          <div className="pt-6 border-t border-border flex justify-end gap-4">
            <Button type="button" variant="ghost" className="rounded-none" onClick={() => setLocation("/admin/properties")} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 min-w-32" disabled={isPending}>
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Property"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
