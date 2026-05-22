import { useGetDashboardStats } from "@workspace/api-client-react";
import { Building2, CheckCircle2, KeySquare, TrendingUp, Users } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading || !stats) {
    return (
      <div className="space-y-8">
        <h1 className="font-serif text-3xl text-foreground">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 bg-card rounded-none" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Properties",
      value: stats.totalProperties,
      icon: Building2,
      color: "text-blue-500"
    },
    {
      title: "Available",
      value: stats.availableProperties,
      icon: KeySquare,
      color: "text-emerald-500"
    },
    {
      title: "Sold/Rented",
      value: stats.soldProperties + stats.rentedProperties,
      icon: CheckCircle2,
      color: "text-amber-500"
    },
    {
      title: "Total Inquiries",
      value: stats.totalInquiries,
      icon: Users,
      color: "text-purple-500"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your real estate portfolio.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <Card key={i} className="rounded-none bg-card border-border shadow-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-none bg-card border-border shadow-none">
          <CardHeader>
            <CardTitle className="font-serif font-normal text-xl text-primary">Recent Inquiries</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentInquiries.length === 0 ? (
              <p className="text-muted-foreground text-sm">No recent inquiries.</p>
            ) : (
              <div className="space-y-6">
                {stats.recentInquiries.map((inquiry) => (
                  <div key={inquiry.id} className="flex flex-col space-y-1 border-b border-border/50 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">{inquiry.name}</span>
                      <span className="text-xs text-muted-foreground">{new Date(inquiry.createdAt).toLocaleDateString()}</span>
                    </div>
                    <span className="text-sm text-primary">{inquiry.propertyTitle || "General Inquiry"}</span>
                    <p className="text-sm text-muted-foreground truncate">{inquiry.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-none bg-card border-border shadow-none">
          <CardHeader>
            <CardTitle className="font-serif font-normal text-xl text-primary">Properties by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.byType).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{type}</span>
                  <span className="font-medium text-foreground">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
