import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

import Home from "@/pages/public/Home";
import Properties from "@/pages/public/Properties";
import PropertyDetail from "@/pages/public/PropertyDetail";
import About from "@/pages/public/About";
import Contact from "@/pages/public/Contact";

import AdminLogin from "@/pages/admin/Login";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminProperties from "@/pages/admin/Properties";
import AdminPropertyForm from "@/pages/admin/PropertyForm";
import AdminInquiries from "@/pages/admin/Inquiries";
import AdminSettings from "@/pages/admin/Settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* Admin Routes */}
      <Route path="/admin/login">
        <AdminLogin />
      </Route>
      <Route path="/admin/properties/new">
        <AdminLayout><AdminPropertyForm /></AdminLayout>
      </Route>
      <Route path="/admin/properties/:id/edit">
        <AdminLayout><AdminPropertyForm /></AdminLayout>
      </Route>
      <Route path="/admin/properties">
        <AdminLayout><AdminProperties /></AdminLayout>
      </Route>
      <Route path="/admin/inquiries">
        <AdminLayout><AdminInquiries /></AdminLayout>
      </Route>
      <Route path="/admin/settings">
        <AdminLayout><AdminSettings /></AdminLayout>
      </Route>
      <Route path="/admin">
        <AdminLayout><AdminDashboard /></AdminLayout>
      </Route>

      {/* Public Routes — flat, each wrapped in PublicLayout */}
      <Route path="/properties/:id">
        <PublicLayout><PropertyDetail /></PublicLayout>
      </Route>
      <Route path="/properties">
        <PublicLayout><Properties /></PublicLayout>
      </Route>
      <Route path="/about">
        <PublicLayout><About /></PublicLayout>
      </Route>
      <Route path="/contact">
        <PublicLayout><Contact /></PublicLayout>
      </Route>
      <Route path="/">
        <PublicLayout><Home /></PublicLayout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
