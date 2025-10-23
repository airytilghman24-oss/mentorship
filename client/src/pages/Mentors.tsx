import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Search, MapPin, Users, Star, MessageCircle, CheckCircle2 } from "lucide-react";
import type { Mentor, User } from "@shared/schema";

type MentorWithUser = Mentor & { user?: User };

export default function Mentors() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const { data: mentors = [], isLoading } = useQuery<MentorWithUser[]>({
    queryKey: ["/api/mentors", searchQuery, locationFilter],
  });

  const createConversationMutation = useMutation({
    mutationFn: async (mentorUserId: string) => {
      return await apiRequest("POST", "/api/conversations", { participantId: mentorUserId });
    },
    onSuccess: () => {
      toast({
        title: "Conversation Started",
        description: "You can now message this mentor!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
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
        description: "Failed to start conversation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "M";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "fill-chart-5 text-chart-5" : "text-muted"
        }`}
      />
    ));
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-r from-purple-600 to-purple-500 border-b border-purple-700/20">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold mb-4 text-white" data-testid="text-page-title">Find Mentors</h1>
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
              <Input
                type="search"
                placeholder="Search by expertise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60"
                data-testid="input-search-mentors"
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

      {/* Mentors List */}
      <div className="px-6 py-6 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-5 animate-pulse" data-testid={`skeleton-mentor-${i}`}>
                <div className="flex gap-4">
                  <div className="w-16 h-16 bg-muted rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-2/3" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : mentors.length === 0 ? (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Mentors Found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or location filters
            </p>
          </Card>
        ) : (
          mentors.map((mentor) => (
            <Card
              key={mentor.id}
              className="p-5 hover-elevate transition-all"
              data-testid={`card-mentor-${mentor.id}`}
            >
              <div className="flex gap-4">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={mentor.user?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-chart-3/10 text-chart-3 font-semibold text-lg">
                      {getInitials(mentor.user?.firstName, mentor.user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  {mentor.verified && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center border-2 border-card">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                {/* Mentor Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-lg font-semibold leading-tight" data-testid={`text-mentor-name-${mentor.id}`}>
                      {mentor.user?.firstName && mentor.user?.lastName
                        ? `${mentor.user.firstName} ${mentor.user.lastName}`
                        : "Mentor"}
                    </h3>
                    {mentor.rating > 0 && (
                      <div className="flex gap-1">{renderStars(mentor.rating)}</div>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground mb-3" data-testid={`text-mentor-title-${mentor.id}`}>
                    {mentor.title}
                  </p>

                  {mentor.location && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                      <MapPin className="w-3 h-3" />
                      <span>{mentor.location}</span>
                    </div>
                  )}

                  <p className="text-sm text-foreground leading-relaxed mb-3 line-clamp-2">
                    {mentor.bio}
                  </p>

                  {/* Expertise Tags */}
                  {mentor.expertise && mentor.expertise.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {mentor.expertise.slice(0, 4).map((exp, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {exp}
                        </Badge>
                      ))}
                      {mentor.expertise.length > 4 && (
                        <Badge variant="secondary" className="text-xs">
                          +{mentor.expertise.length - 4} more
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full flex-1"
                      data-testid={`button-view-profile-${mentor.id}`}
                    >
                      View Profile
                    </Button>
                    {mentor.availableForMentorship && mentor.userId && (
                      <Button
                        size="sm"
                        className="rounded-full flex-1"
                        onClick={() => createConversationMutation.mutate(mentor.userId!)}
                        disabled={createConversationMutation.isPending}
                        data-testid={`button-message-${mentor.id}`}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Message
                      </Button>
                    )}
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
