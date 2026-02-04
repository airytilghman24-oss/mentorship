import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Search, UserPlus, Users, Clock, Check, X, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import type { User, Friendship } from "@shared/schema";

type FriendRequest = Friendship & { requester: User };
type SentRequest = Friendship & { addressee: User };

export default function Friends() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("friends");

  const { data: friends = [], isLoading: friendsLoading } = useQuery<User[]>({
    queryKey: ["/api/friends"],
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery<FriendRequest[]>({
    queryKey: ["/api/friends/requests"],
  });

  const { data: sentRequests = [], isLoading: sentLoading } = useQuery<SentRequest[]>({
    queryKey: ["/api/friends/sent"],
  });

  const { data: searchResults = [], isLoading: searchLoading } = useQuery<User[]>({
    queryKey: ["/api/users/search", searchQuery],
    enabled: searchQuery.length >= 2,
  });

  const sendRequestMutation = useMutation({
    mutationFn: async (addresseeId: string) => {
      return await apiRequest("POST", "/api/friends/request", { addresseeId });
    },
    onSuccess: () => {
      toast({
        title: "Friend Request Sent",
        description: "Your friend request has been sent!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/search"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        window.location.href = "/api/login";
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send friend request.",
        variant: "destructive",
      });
    },
  });

  const acceptRequestMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/friends/${id}/accept`, {});
    },
    onSuccess: () => {
      toast({
        title: "Friend Added",
        description: "You are now friends!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        window.location.href = "/api/login";
        return;
      }
      toast({
        title: "Error",
        description: "Failed to accept friend request.",
        variant: "destructive",
      });
    },
  });

  const declineRequestMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/friends/${id}/decline`, {});
    },
    onSuccess: () => {
      toast({
        title: "Request Declined",
        description: "Friend request has been declined.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        window.location.href = "/api/login";
        return;
      }
      toast({
        title: "Error",
        description: "Failed to decline friend request.",
        variant: "destructive",
      });
    },
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-r from-pink-600 to-pink-500 border-b border-pink-700/20">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold mb-4 text-white" data-testid="text-page-title">Friends</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
            <Input
              type="search"
              placeholder="Search for people to add..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60"
              data-testid="input-search-users"
            />
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Search Results */}
        {searchQuery.length >= 2 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">Search Results</h2>
            {searchLoading ? (
              <Card className="p-4 animate-pulse">
                <div className="h-12 bg-muted rounded"></div>
              </Card>
            ) : searchResults.length === 0 ? (
              <Card className="p-4 text-center text-muted-foreground text-sm">
                No users found matching "{searchQuery}"
              </Card>
            ) : (
              <div className="space-y-3">
                {searchResults.map((user) => (
                  <Card key={user.id} className="p-4" data-testid={`card-search-user-${user.id}`}>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={user.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-muted">
                          {getInitials(user.firstName, user.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        {user.school && (
                          <p className="text-sm text-muted-foreground truncate">{user.school}</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={() => sendRequestMutation.mutate(user.id)}
                        disabled={sendRequestMutation.isPending}
                        data-testid={`button-add-friend-${user.id}`}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Add
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full mb-4">
            <TabsTrigger value="friends" className="flex-1" data-testid="tab-friends">
              <Users className="w-4 h-4 mr-1" />
              Friends ({friends.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex-1" data-testid="tab-requests">
              <Clock className="w-4 h-4 mr-1" />
              Requests ({requests.length})
            </TabsTrigger>
          </TabsList>

          {/* Friends List */}
          <TabsContent value="friends">
            {friendsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="p-4 animate-pulse">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-muted rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-muted rounded w-32 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-24"></div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : friends.length === 0 ? (
              <Card className="p-8 text-center">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <h3 className="font-semibold mb-1">No Friends Yet</h3>
                <p className="text-sm text-muted-foreground">
                  Search for people above to add them as friends
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {friends.map((friend) => (
                  <Card key={friend.id} className="p-4 hover-elevate" data-testid={`card-friend-${friend.id}`}>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={friend.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(friend.firstName, friend.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">
                          {friend.firstName} {friend.lastName}
                        </p>
                        {friend.school && (
                          <p className="text-sm text-muted-foreground truncate">{friend.school}</p>
                        )}
                        {friend.location && (
                          <p className="text-xs text-muted-foreground truncate">{friend.location}</p>
                        )}
                      </div>
                      <Link href="/messages">
                        <Button size="sm" variant="outline" data-testid={`button-message-${friend.id}`}>
                          <MessageCircle className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Friend Requests */}
          <TabsContent value="requests">
            {requestsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Card key={i} className="p-4 animate-pulse">
                    <div className="h-16 bg-muted rounded"></div>
                  </Card>
                ))}
              </div>
            ) : requests.length === 0 ? (
              <Card className="p-8 text-center">
                <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <h3 className="font-semibold mb-1">No Pending Requests</h3>
                <p className="text-sm text-muted-foreground">
                  Friend requests you receive will appear here
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {requests.map((request) => (
                  <Card key={request.id} className="p-4" data-testid={`card-request-${request.id}`}>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={request.requester.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(request.requester.firstName, request.requester.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">
                          {request.requester.firstName} {request.requester.lastName}
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          Wants to be friends
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          onClick={() => acceptRequestMutation.mutate(request.id)}
                          disabled={acceptRequestMutation.isPending}
                          data-testid={`button-accept-${request.id}`}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => declineRequestMutation.mutate(request.id)}
                          disabled={declineRequestMutation.isPending}
                          data-testid={`button-decline-${request.id}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Sent Requests */}
            {sentRequests.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">Sent Requests</h3>
                <div className="space-y-3">
                  {sentRequests.map((request) => (
                    <Card key={request.id} className="p-4 opacity-75" data-testid={`card-sent-${request.id}`}>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={request.addressee.profileImageUrl || undefined} />
                          <AvatarFallback className="bg-muted text-muted-foreground">
                            {getInitials(request.addressee.firstName, request.addressee.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate text-sm">
                            {request.addressee.firstName} {request.addressee.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">Pending</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
