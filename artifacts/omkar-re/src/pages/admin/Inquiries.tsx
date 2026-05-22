import { useListInquiries, useMarkInquiryRead, useDeleteInquiry, getListInquiriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Trash2, Mail, CheckCircle2, Circle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function AdminInquiries() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useListInquiries({ page: 1, limit: 100 });
  const markRead = useMarkInquiryRead();
  const deleteInquiry = useDeleteInquiry();

  const handleToggleRead = (id: string, currentIsRead: boolean) => {
    markRead.mutate({ id, data: { isRead: !currentIsRead } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListInquiriesQueryKey() });
      }
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this inquiry permanently?")) {
      deleteInquiry.mutate({ id }, {
        onSuccess: () => {
          toast.success("Inquiry deleted");
          queryClient.invalidateQueries({ queryKey: getListInquiriesQueryKey() });
        }
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-foreground mb-2">Inquiries</h1>
        <p className="text-muted-foreground">Manage messages and leads from potential clients.</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-none" />)}
        </div>
      ) : data?.inquiries.length === 0 ? (
        <div className="text-center py-20 bg-card border border-border">
          <Mail className="mx-auto h-10 w-10 text-muted-foreground mb-4 opacity-50" />
          <p className="text-muted-foreground">Inbox is empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {data?.inquiries.map((inquiry) => (
            <Card key={inquiry.id} className={`rounded-none border-border shadow-none transition-colors ${inquiry.isRead ? 'bg-card/50' : 'bg-card'}`}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6 justify-between">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className={`text-lg ${inquiry.isRead ? 'font-medium text-foreground/80' : 'font-bold text-foreground'}`}>
                            {inquiry.name}
                          </h3>
                          {!inquiry.isRead && (
                            <Badge className="bg-primary text-primary-foreground rounded-none border-none h-5 px-2 text-[10px] uppercase">New</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <a href={`mailto:${inquiry.email}`} className="hover:text-primary transition-colors">{inquiry.email}</a>
                          <span>•</span>
                          <a href={`tel:${inquiry.phone}`} className="hover:text-primary transition-colors">{inquiry.phone}</a>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(inquiry.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="bg-background/50 p-4 border-l-2 border-primary/50 text-sm leading-relaxed">
                      {inquiry.propertyTitle && (
                        <p className="font-medium text-primary mb-2">Regarding: {inquiry.propertyTitle}</p>
                      )}
                      <p className="text-foreground/90 whitespace-pre-wrap">{inquiry.message}</p>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
                    <Button 
                      variant="ghost" 
                      className={`w-full justify-start rounded-none ${inquiry.isRead ? 'text-muted-foreground' : 'text-primary'}`}
                      onClick={() => handleToggleRead(inquiry.id, inquiry.isRead)}
                      disabled={markRead.isPending}
                    >
                      {inquiry.isRead ? <CheckCircle2 className="mr-2 w-4 h-4" /> : <Circle className="mr-2 w-4 h-4" />}
                      {inquiry.isRead ? "Mark Unread" : "Mark Read"}
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start rounded-none text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(inquiry.id)}
                      disabled={deleteInquiry.isPending}
                    >
                      <Trash2 className="mr-2 w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
