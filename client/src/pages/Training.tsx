import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, GraduationCap, Calendar, MapPin, Clock, Globe } from "lucide-react";
import type { TrainingProgram } from "@shared/schema";
import { format } from "date-fns";

export default function Training() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: programs = [], isLoading } = useQuery<TrainingProgram[]>({
    queryKey: ["/api/training", searchQuery],
  });

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "workshop":
        return "bg-primary/10 text-primary border-primary/20";
      case "course":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20";
      case "certification":
        return "bg-chart-5/10 text-chart-5 border-chart-5/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-r from-green-600 to-green-500 border-b border-green-700/20">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold mb-4 text-white" data-testid="text-page-title">Training Programs</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
            <Input
              type="search"
              placeholder="Search programs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60"
              data-testid="input-search-programs"
            />
          </div>
        </div>
      </div>

      {/* Programs List */}
      <div className="px-6 py-6 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-5 animate-pulse" data-testid={`skeleton-program-${i}`}>
                <div className="space-y-3">
                  <div className="h-32 bg-muted rounded-lg" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </Card>
            ))}
          </div>
        ) : programs.length === 0 ? (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <GraduationCap className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Programs Found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search criteria
            </p>
          </Card>
        ) : (
          programs.map((program) => (
            <Card
              key={program.id}
              className="overflow-hidden hover-elevate transition-all"
              data-testid={`card-program-${program.id}`}
            >
              {/* Thumbnail */}
              {program.thumbnail && (
                <div className="aspect-video bg-muted relative overflow-hidden">
                  <img
                    src={program.thumbnail}
                    alt={program.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-lg font-semibold leading-tight flex-1" data-testid={`text-program-title-${program.id}`}>
                    {program.title}
                  </h3>
                  <Badge variant="outline" className={getTypeColor(program.type)}>
                    {program.type}
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground mb-3" data-testid={`text-program-org-${program.id}`}>
                  {program.organization}
                </p>

                <p className="text-sm text-foreground leading-relaxed mb-4 line-clamp-3">
                  {program.description}
                </p>

                {/* Meta Information */}
                <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                  {program.duration && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{program.duration}</span>
                    </div>
                  )}
                  {program.startDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Starts {format(new Date(program.startDate), "MMM d, yyyy")}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    {program.isOnline ? (
                      <>
                        <Globe className="w-4 h-4" />
                        <span>Online</span>
                      </>
                    ) : program.location ? (
                      <>
                        <MapPin className="w-4 h-4" />
                        <span>{program.location}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                {/* Skills Tags */}
                {program.skills && program.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {program.skills.slice(0, 4).map((skill, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {program.skills.length > 4 && (
                      <Badge variant="secondary" className="text-xs">
                        +{program.skills.length - 4} more
                      </Badge>
                    )}
                  </div>
                )}

                <Button
                  className="w-full rounded-full"
                  size="sm"
                  data-testid={`button-learn-more-${program.id}`}
                >
                  Learn More
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
