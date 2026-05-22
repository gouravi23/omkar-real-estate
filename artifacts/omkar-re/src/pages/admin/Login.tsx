import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAdminLogin } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const loginMutation = useAdminLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(
      { data },
      {
        onSuccess: (response) => {
          window.localStorage.setItem("omkar_admin_token", response.token);
          toast.success("Welcome back");
          setLocation("/admin");
        },
        onError: (error) => {
          toast.error("Invalid credentials");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl tracking-widest text-primary mb-2">OMKAR</h1>
          <p className="text-muted-foreground uppercase tracking-widest text-sm">Private Member Portal</p>
        </div>

        <div className="bg-card border border-border p-8 shadow-2xl relative">
          {/* Decorative corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-primary/50" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-primary/50" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-primary/50" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-primary/50" />

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground uppercase tracking-wider text-xs">Email</Label>
              <Input
                id="email"
                type="email"
                className="bg-background border-border focus-visible:ring-primary rounded-none"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-muted-foreground uppercase tracking-wider text-xs">Password</Label>
              <Input
                id="password"
                type="password"
                className="bg-background border-border focus-visible:ring-primary rounded-none"
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 transition-colors uppercase tracking-widest h-12"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Enter"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
