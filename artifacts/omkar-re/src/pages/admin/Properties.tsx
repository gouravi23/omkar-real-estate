import { Link, useLocation } from "wouter";
import { 
  useAdminListProperties, 
  useDeleteProperty, 
  useToggleFeatured, 
  useUpdatePropertyStatus,
  getAdminListPropertiesQueryKey
} from "@workspace/api-client-react";
import { Plus, MoreHorizontal, Pencil, Trash2, Star, StarOff, CheckCircle, XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyStatus } from "@workspace/api-client-react";

export default function AdminProperties() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data, isLoading } = useAdminListProperties({ page: 1, limit: 100 });
  const deleteProperty = useDeleteProperty();
  const toggleFeatured = useToggleFeatured();
  const updateStatus = useUpdatePropertyStatus();

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      deleteProperty.mutate({ id }, {
        onSuccess: () => {
          toast.success("Property deleted");
          queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
        }
      });
    }
  };

  const handleToggleFeatured = (id: string, current: boolean) => {
    toggleFeatured.mutate({ id, data: { featured: !current } }, {
      onSuccess: () => {
        toast.success(current ? "Removed from featured" : "Added to featured");
        queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
      }
    });
  };

  const handleStatusChange = (id: string, status: PropertyStatus) => {
    updateStatus.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast.success(`Status updated to ${status}`);
        queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl text-foreground mb-2">Properties</h1>
          <p className="text-muted-foreground">Manage your real estate listings.</p>
        </div>
        <Button asChild className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90">
          <Link href="/admin/properties/new">
            <Plus className="mr-2 h-4 w-4" /> Add Property
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-none" />)}
        </div>
      ) : data?.properties.length === 0 ? (
        <div className="text-center py-20 bg-card border border-border">
          <p className="text-muted-foreground">No properties found.</p>
          <Button variant="link" asChild className="mt-4 text-primary">
            <Link href="/admin/properties/new">Create your first listing</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.properties.map((property) => (
            <Card key={property.id} className="rounded-none border-border bg-card shadow-none">
              <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-full sm:w-48 aspect-video bg-muted relative overflow-hidden">
                  {property.images?.[0] ? (
                    <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      No Image
                    </div>
                  )}
                </div>
                
                <div className="flex-1 space-y-2 text-center sm:text-left w-full sm:w-auto">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <h3 className="font-serif text-lg font-medium text-foreground">{property.title}</h3>
                    {property.featured && <Badge variant="secondary" className="rounded-none bg-primary/20 text-primary border-none">Featured</Badge>}
                    <Badge variant="outline" className="rounded-none capitalize">{property.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{property.location}, {property.city}</p>
                  <p className="font-medium text-primary">{formatPrice(property.price)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-none">
                        <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-none">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/properties/${property.id}/edit`}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleFeatured(property.id, property.featured)}>
                        {property.featured ? <StarOff className="mr-2 h-4 w-4" /> : <Star className="mr-2 h-4 w-4" />} 
                        {property.featured ? "Remove Featured" : "Make Featured"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleStatusChange(property.id, "available")}>
                        <CheckCircle className="mr-2 h-4 w-4" /> Mark Available
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(property.id, "sold")}>
                        <XCircle className="mr-2 h-4 w-4" /> Mark Sold
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDelete(property.id)} className="text-destructive focus:bg-destructive/10">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
