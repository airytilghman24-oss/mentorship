import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Handshake, Building2, Plus, School, Scale, Heart, Globe, Phone, Mail, MapPin, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Partner } from "@shared/schema";

const partnerTypes = [
  { value: "all", label: "All Partners", icon: Building2 },
  { value: "school", label: "Schools & Education", icon: School },
  { value: "court-service", label: "Court Services", icon: Scale },
  { value: "nonprofit", label: "Nonprofits", icon: Heart },
  { value: "government", label: "Government Agencies", icon: Building2 },
  { value: "other", label: "Other", icon: Globe },
];

export default function Partners() {
  const { toast } = useToast();
  const [selectedType, setSelectedType] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "school",
    description: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    website: "",
    servicesOffered: "",
  });

  const { data: partners = [], isLoading } = useQuery<Partner[]>({
    queryKey: ["/api/partners", selectedType === "all" ? undefined : selectedType],
  });

  const createPartnerMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/partners", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          servicesOffered: data.servicesOffered 
            ? data.servicesOffered.split(",").map((s: string) => s.trim()) 
            : [],
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partners"] });
      toast({
        title: "Success",
        description: "Partnership application submitted! We'll review it shortly.",
      });
      setIsDialogOpen(false);
      setFormData({
        name: "",
        type: "school",
        description: "",
        contactName: "",
        contactEmail: "",
        contactPhone: "",
        address: "",
        website: "",
        servicesOffered: "",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPartnerMutation.mutate(formData);
  };

  const activePartners = partners.filter(p => p.status === "active");

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Our Partners</h1>
            <p className="text-sm opacity-90 mt-1">Organizations helping youth succeed</p>
          </div>
          <Handshake className="w-8 h-8 opacity-80" />
        </div>

        {/* Type Filter */}
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground" data-testid="select-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {partnerTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="p-5">
        {/* Stats Card */}
        <Card className="mb-5 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-primary">{activePartners.length}</p>
                <p className="text-sm text-muted-foreground">Active Partners</p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-become-partner">
                    <Plus className="w-4 h-4 mr-2" />
                    Become a Partner
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Partner Application</DialogTitle>
                    <DialogDescription>
                      Join us in helping youth build better futures
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Organization Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        data-testid="input-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="type">Organization Type *</Label>
                      <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                        <SelectTrigger data-testid="select-form-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {partnerTypes.filter(t => t.value !== "all").map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="description">About Your Organization *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                        required
                        data-testid="input-description"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactName">Contact Person *</Label>
                      <Input
                        id="contactName"
                        value={formData.contactName}
                        onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                        required
                        data-testid="input-contact-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Contact Email *</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        required
                        data-testid="input-contact-email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactPhone">Contact Phone</Label>
                      <Input
                        id="contactPhone"
                        type="tel"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        data-testid="input-contact-phone"
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        data-testid="input-address"
                      />
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://..."
                        data-testid="input-website"
                      />
                    </div>
                    <div>
                      <Label htmlFor="services">Services Offered (comma-separated)</Label>
                      <Input
                        id="services"
                        value={formData.servicesOffered}
                        onChange={(e) => setFormData({ ...formData, servicesOffered: e.target.value })}
                        placeholder="e.g., Job placement, Training, Counseling"
                        data-testid="input-services"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1" disabled={createPartnerMutation.isPending} data-testid="button-submit">
                        {createPartnerMutation.isPending ? "Submitting..." : "Submit Application"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Partners List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : activePartners.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Handshake className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground mb-4">
                {selectedType !== "all" ? "No partners found in this category" : "No partners available yet"}
              </p>
              <p className="text-sm text-muted-foreground">
                Be the first to partner with us!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {activePartners.map((partner) => (
              <Card key={partner.id} className="hover-elevate" data-testid={`card-partner-${partner.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base mb-1">
                        {partner.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 text-xs">
                        {partner.description}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="whitespace-nowrap text-[10px]">
                      {partnerTypes.find(t => t.value === partner.type)?.label || partner.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-3">
                  {partner.servicesOffered && partner.servicesOffered.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {partner.servicesOffered.slice(0, 3).map((service, i) => (
                        <span key={i} className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full">
                          {service}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {partner.contactEmail && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Mail className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{partner.contactEmail}</span>
                      </div>
                    )}
                    {partner.contactPhone && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{partner.contactPhone}</span>
                      </div>
                    )}
                    {partner.address && (
                      <div className="flex items-center gap-1.5 text-muted-foreground col-span-2">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{partner.address}</span>
                      </div>
                    )}
                    {partner.referralCount > 0 && (
                      <div className="flex items-center gap-1.5 text-primary col-span-2">
                        <Users className="w-3 h-3 flex-shrink-0" />
                        <span className="font-medium">{partner.referralCount} youth referred</span>
                      </div>
                    )}
                  </div>

                  {partner.website && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      asChild
                      data-testid="button-visit-website"
                    >
                      <a href={partner.website} target="_blank" rel="noopener noreferrer">
                        <Globe className="w-4 h-4 mr-2" />
                        Visit Website
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
