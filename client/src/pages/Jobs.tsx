import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Search, MapPin, Briefcase, Clock, DollarSign, Building2 } from "lucide-react";
import type { Job } from "@shared/schema";
import { format } from "date-fns";

export default function Jobs() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs", searchQuery, locationFilter],
  });

  const applyMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await apiRequest("POST", `/api/jobs/${jobId}/apply`, {});
    },
    onSuccess: () => {
      toast({
        title: "Application Submitted",
        description: "Your application has been submitted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getJobTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "full-time":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20";
      case "part-time":
        return "bg-primary/10 text-primary border-primary/20";
      case "internship":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-r from-yellow-600 to-yellow-500 border-b border-yellow-700/20">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold mb-4 text-white" data-testid="text-page-title">Job Opportunities</h1>
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
              <Input
                type="search"
                placeholder="Search jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60"
                data-testid="input-search-jobs"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
              <Input
                type="text"
                placeholder="Location..."
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="pl-10 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60"
                data-testid="input-filter-location"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="px-6 py-6 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-5 animate-pulse" data-testid={`skeleton-job-${i}`}>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-muted rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-2/3" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Jobs Found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or location filters
            </p>
          </Card>
        ) : (
          jobs.map((job) => (
            <Card
              key={job.id}
              className="p-5 hover-elevate transition-all"
              data-testid={`card-job-${job.id}`}
            >
              <div className="flex gap-4">
                {/* Company Logo */}
                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                  {job.companyLogo ? (
                    <img
                      src={job.companyLogo}
                      alt={job.company}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <Building2 className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>

                {/* Job Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold mb-1 leading-tight" data-testid={`text-job-title-${job.id}`}>
                    {job.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3" data-testid={`text-job-company-${job.id}`}>
                    {job.company}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant="outline" className={getJobTypeColor(job.type)}>
                      <Briefcase className="w-3 h-3 mr-1" />
                      {job.type}
                    </Badge>
                    <Badge variant="outline">
                      <MapPin className="w-3 h-3 mr-1" />
                      {job.location}
                    </Badge>
                    {job.salary && (
                      <Badge variant="outline">
                        <DollarSign className="w-3 h-3 mr-1" />
                        {job.salary}
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-foreground leading-relaxed mb-3 line-clamp-2">
                    {job.description}
                  </p>

                  {job.requirements && job.requirements.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {job.requirements.slice(0, 3).map((req, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {req}
                        </Badge>
                      ))}
                      {job.requirements.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{job.requirements.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>Posted {format(new Date(job.postedAt), "MMM d, yyyy")}</span>
                    </div>
                    <Button
                      size="sm"
                      className="rounded-full"
                      onClick={() => applyMutation.mutate(job.id)}
                      disabled={applyMutation.isPending}
                      data-testid={`button-apply-${job.id}`}
                    >
                      Apply Now
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
