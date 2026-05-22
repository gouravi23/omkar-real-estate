import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSubmitInquiry } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Loader2, Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Valid phone number required"),
  message: z.string().min(10, "Please provide some details about your inquiry"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function Contact() {
  const submitInquiry = useSubmitInquiry();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    }
  });

  const onSubmit = (data: ContactFormValues) => {
    submitInquiry.mutate({
      data: {
        ...data,
      }
    }, {
      onSuccess: () => {
        toast.success("Message Received", {
          description: "Our advisory team will contact you shortly."
        });
        form.reset();
      }
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border py-16">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">Private Consultation</h1>
          <p className="text-muted-foreground font-light leading-relaxed">
            Connect with our senior partners to discuss your real estate requirements in absolute confidence.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 max-w-6xl mx-auto">
          
          {/* Contact Details */}
          <div className="space-y-12">
            <div>
              <h2 className="font-serif text-3xl text-foreground mb-8">Our Office</h2>
              <p className="text-muted-foreground font-light mb-8 max-w-md">
                We operate by appointment only to ensure the privacy and undivided attention our clients expect.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 text-primary mt-1 shrink-0" />
                  <div>
                    <h4 className="text-foreground uppercase tracking-widest text-sm font-medium mb-2">Headquarters</h4>
                    <p className="text-muted-foreground font-light leading-relaxed">
                      Mumbai<br />
                      India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="w-6 h-6 text-primary mt-1 shrink-0" />
                  <div>
                    <h4 className="text-foreground uppercase tracking-widest text-sm font-medium mb-2">Direct Line</h4>
                    <p className="text-muted-foreground font-light leading-relaxed">
                      +91 97021 21223
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail className="w-6 h-6 text-primary mt-1 shrink-0" />
                  <div>
                    <h4 className="text-foreground uppercase tracking-widest text-sm font-medium mb-2">Electronic Mail</h4>
                    <p className="text-muted-foreground font-light leading-relaxed">
                      harishmokari999@gmail.com
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="aspect-video w-full border border-border bg-card p-2">
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0, filter: "grayscale(1) invert(1) contrast(0.8)" }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps/embed/v1/place?key=API_KEY_PLACEHOLDER&q=Mumbai,India`}
              ></iframe>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card border border-border p-8 md:p-12 relative overflow-hidden">
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-primary/50" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-primary/50" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-primary/50" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-primary/50" />

            <h3 className="font-serif text-2xl text-foreground mb-8">Send an Inquiry</h3>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">Full Name</Label>
                <Input id="name" className="rounded-none bg-background border-border h-12" {...form.register("name")} />
                {form.formState.errors.name && <span className="text-destructive text-xs">{form.formState.errors.name.message}</span>}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">Email Address</Label>
                  <Input id="email" type="email" className="rounded-none bg-background border-border h-12" {...form.register("email")} />
                  {form.formState.errors.email && <span className="text-destructive text-xs">{form.formState.errors.email.message}</span>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs uppercase tracking-wider text-muted-foreground">Phone Number</Label>
                  <Input id="phone" type="tel" className="rounded-none bg-background border-border h-12" {...form.register("phone")} />
                  {form.formState.errors.phone && <span className="text-destructive text-xs">{form.formState.errors.phone.message}</span>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-xs uppercase tracking-wider text-muted-foreground">Requirements</Label>
                <Textarea id="message" rows={6} placeholder="Please share details about your investment goals or property requirements..." className="rounded-none bg-background border-border resize-none" {...form.register("message")} />
                {form.formState.errors.message && <span className="text-destructive text-xs">{form.formState.errors.message.message}</span>}
              </div>

              <Button type="submit" className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 uppercase tracking-widest h-14 mt-4" disabled={submitInquiry.isPending}>
                {submitInquiry.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Request"}
              </Button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
