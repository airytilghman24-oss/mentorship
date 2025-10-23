import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/lib/websocket";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Send, ArrowLeft, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import type { Conversation, Message, User } from "@shared/schema";

type ConversationWithParticipants = Conversation & {
  participant1?: User;
  participant2?: User;
  lastMessage?: Message;
  unreadCount?: number;
};

type MessageWithSender = Message & {
  sender?: User;
};

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // WebSocket for real-time messages
  const handleWebSocketMessage = useCallback((data: any) => {
    if (data.type === 'new_message' && data.conversationId === selectedConversation) {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedConversation, "messages"] });
    }
    queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
  }, [selectedConversation]);

  useWebSocket(handleWebSocketMessage);

  const { data: conversations = [] } = useQuery<ConversationWithParticipants[]>({
    queryKey: ["/api/conversations"],
  });

  const { data: messages = [] } = useQuery<MessageWithSender[]>({
    queryKey: ["/api/conversations", selectedConversation, "messages"],
    enabled: !!selectedConversation,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", `/api/conversations/${selectedConversation}/messages`, { content });
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedConversation, "messages"] });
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
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageMutation.mutate(messageText);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const getOtherParticipant = (conversation: ConversationWithParticipants) => {
    if (conversation.participant1?.id === user?.id) {
      return conversation.participant2;
    }
    return conversation.participant1;
  };

  if (selectedConversation) {
    const conversation = conversations.find((c) => c.id === selectedConversation);
    const otherParticipant = conversation ? getOtherParticipant(conversation) : null;

    return (
      <div className="flex flex-col h-screen bg-background">
        {/* Chat Header */}
        <div className="sticky top-0 z-40 bg-card border-b border-card-border">
          <div className="flex items-center gap-3 px-6 py-4">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setSelectedConversation(null)}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Avatar className="w-10 h-10">
              <AvatarImage src={otherParticipant?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {getInitials(otherParticipant?.firstName, otherParticipant?.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="font-semibold" data-testid="text-chat-participant-name">
                {otherParticipant?.firstName && otherParticipant?.lastName
                  ? `${otherParticipant.firstName} ${otherParticipant.lastName}`
                  : "User"}
              </h2>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((message) => {
            const isSent = message.senderId === user?.id;
            return (
              <div
                key={message.id}
                className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                data-testid={`message-${message.id}`}
              >
                <div className={`flex gap-2 max-w-[75%] ${isSent ? "flex-row-reverse" : "flex-row"}`}>
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src={message.sender?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                      {getInitials(message.sender?.firstName, message.sender?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        isSent
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      <p className="text-sm leading-relaxed break-words">{message.content}</p>
                    </div>
                    <p className={`text-xs text-muted-foreground mt-1 ${isSent ? "text-right" : "text-left"}`}>
                      {format(new Date(message.createdAt), "h:mm a")}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="border-t border-border bg-card px-6 py-4">
          <div className="flex gap-3">
            <Input
              type="text"
              placeholder="Type a message..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 rounded-full"
              data-testid="input-message"
            />
            <Button
              type="submit"
              size="icon"
              className="rounded-full flex-shrink-0"
              disabled={!messageText.trim() || sendMessageMutation.isPending}
              data-testid="button-send"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card border-b border-card-border">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Messages</h1>
        </div>
      </div>

      {/* Conversations List */}
      <div className="px-6 py-6 space-y-3">
        {conversations.length === 0 ? (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <MessageSquare className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Messages Yet</h3>
            <p className="text-sm text-muted-foreground">
              Start messaging mentors to begin conversations
            </p>
          </Card>
        ) : (
          conversations.map((conversation) => {
            const otherParticipant = getOtherParticipant(conversation);
            return (
              <Card
                key={conversation.id}
                className="p-4 hover-elevate active-elevate-2 cursor-pointer transition-all"
                onClick={() => setSelectedConversation(conversation.id)}
                data-testid={`card-conversation-${conversation.id}`}
              >
                <div className="flex gap-3">
                  <Avatar className="w-12 h-12 flex-shrink-0">
                    <AvatarImage src={otherParticipant?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {getInitials(otherParticipant?.firstName, otherParticipant?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-semibold truncate">
                        {otherParticipant?.firstName && otherParticipant?.lastName
                          ? `${otherParticipant.firstName} ${otherParticipant.lastName}`
                          : "User"}
                      </h3>
                      {conversation.lastMessageAt && (
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {format(new Date(conversation.lastMessageAt), "MMM d")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.lastMessage?.content || "Start a conversation"}
                      </p>
                      {conversation.unreadCount && conversation.unreadCount > 0 && (
                        <Badge className="flex-shrink-0 bg-primary text-primary-foreground rounded-full h-5 min-w-5 px-1.5">
                          {conversation.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
