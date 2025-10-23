import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Search, Users, CheckCircle2 } from "lucide-react";
import type { Community } from "@shared/schema";

type CommunityWithMembership = Community & {
  isMember?: boolean;
};

export default function Communities() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: communities = [], isLoading } = useQuery<CommunityWithMembership[]>({
    queryKey: ["/api/communities", searchQuery],
  });

  const joinMutation = useMutation({
    mutationFn: async (communityId: string) => {
      await apiRequest("POST", `/api/communities/${communityId}/join`, {});
    },
    onSuccess: () => {
      toast({
        title: "Joined Community",
        description: "Welcome to the community!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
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
        description: "Failed to join community. Please try again.",
        variant: "destructive",
      });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: async (communityId: string) => {
      await apiRequest("DELETE", `/api/communities/${communityId}/leave`, {});
    },
    onSuccess: () => {
      toast({
        title: "Left Community",
        description: "You've left the community.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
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
        description: "Failed to leave community. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "career":
        return "bg-primary/10 text-primary border-primary/20";
      case "tech":
        return "bg-chart-3/10 text-chart-3 border-chart-3/20";
      case "creative":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      case "business":
        return "bg-chart-5/10 text-chart-5 border-chart-5/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card border-b border-card-border">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-page-title">Communities</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search communities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full"
              data-testid="input-search-communities"
            />
          </div>
        </div>
      </div>

      {/* Communities Grid */}
      <div className="px-6 py-6 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden animate-pulse" data-testid={`skeleton-community-${i}`}>
                <div className="aspect-video bg-muted" />
                <div className="p-5 space-y-2">
                  <div className="h-4 bg-muted rounded w-2/3" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </Card>
            ))}
          </div>
        ) : communities.length === 0 ? (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Communities Found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search criteria
            </p>
          </Card>
        ) : (
          communities.map((community) => (
            <Card
              key={community.id}
              className="overflow-hidden hover-elevate transition-all"
              data-testid={`card-community-${community.id}`}
            >
              {/* Cover Image */}
              <div className="relative aspect-video bg-gradient-to-br from-muted to-muted/50 overflow-hidden">
                {community.coverImage ? (
                  <>
                    <img
                      src={community.coverImage}
                      alt={community.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Users className="w-16 h-16 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-xl font-bold text-white drop-shadow-lg" data-testid={`text-community-name-${community.id}`}>
                    {community.name}
                  </h3>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className={getCategoryColor(community.category)}>
                    {community.category}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="w-3 h-3" />
                    <span>{community.memberCount} member{community.memberCount !== 1 ? 's' : ''}</span>
                  </div>
                </div>

                <p className="text-sm text-foreground leading-relaxed mb-4 line-clamp-2">
                  {community.description}
                </p>

                {community.isMember ? (
                  <Button
                    variant="outline"
                    className="w-full rounded-full"
                    onClick={() => leaveMutation.mutate(community.id)}
                    disabled={leaveMutation.isPending}
                    data-testid={`button-leave-${community.id}`}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Joined
                  </Button>
                ) : (
                  <Button
                    className="w-full rounded-full"
                    onClick={() => joinMutation.mutate(community.id)}
                    disabled={joinMutation.isPending}
                    data-testid={`button-join-${community.id}`}
                  >
                    Join Community
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
