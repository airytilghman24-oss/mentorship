import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import {
  insertJobSchema,
  insertTrainingProgramSchema,
  insertMentorSchema,
  insertCommunitySchema,
  insertResourceSchema,
  insertPartnerSchema,
} from "@shared/schema";

// WebSocket client tracking
const wsClients = new Map<string, WebSocket>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.patch('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const profileSchema = z.object({
        bio: z.string().optional(),
        school: z.string().optional(),
        age: z.number().min(13).max(99).optional().nullable(),
        birthday: z.string().optional().nullable(),
        location: z.string().optional().nullable(),
        interests: z.array(z.string()).optional().nullable(),
      });
      const { bio, school, age, birthday, location, interests } = profileSchema.parse(req.body);
      
      const user = await storage.updateUserProfile(userId, {
        bio,
        school,
        age,
        birthday,
        location,
        interests,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Birthday routes
  app.get('/api/birthdays/upcoming', isAuthenticated, async (req: any, res) => {
    try {
      const users = await storage.getUsersWithUpcomingBirthdays();
      res.json(users);
    } catch (error) {
      console.error("Error fetching birthdays:", error);
      res.status(500).json({ message: "Failed to fetch birthdays" });
    }
  });

  // Job routes
  app.get('/api/jobs', isAuthenticated, async (req: any, res) => {
    try {
      const { search, location } = req.query;
      const jobs = await storage.getJobs(
        search as string | undefined,
        location as string | undefined
      );
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.get('/api/jobs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  app.post('/api/jobs', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error) {
      console.error("Error creating job:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  app.post('/api/jobs/:id/apply', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobId = req.params.id;
      
      const application = await storage.createJobApplication({
        jobId,
        userId,
      });
      
      res.status(201).json(application);
    } catch (error) {
      console.error("Error applying to job:", error);
      res.status(500).json({ message: "Failed to apply to job" });
    }
  });

  // Training program routes
  app.get('/api/training', isAuthenticated, async (req: any, res) => {
    try {
      const { search } = req.query;
      const programs = await storage.getTrainingPrograms(search as string | undefined);
      res.json(programs);
    } catch (error) {
      console.error("Error fetching training programs:", error);
      res.status(500).json({ message: "Failed to fetch training programs" });
    }
  });

  app.get('/api/training/:id', isAuthenticated, async (req: any, res) => {
    try {
      const program = await storage.getTrainingProgram(req.params.id);
      if (!program) {
        return res.status(404).json({ message: "Training program not found" });
      }
      res.json(program);
    } catch (error) {
      console.error("Error fetching training program:", error);
      res.status(500).json({ message: "Failed to fetch training program" });
    }
  });

  app.post('/api/training', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertTrainingProgramSchema.parse(req.body);
      const program = await storage.createTrainingProgram(validatedData);
      res.status(201).json(program);
    } catch (error) {
      console.error("Error creating training program:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid program data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create training program" });
    }
  });

  // Mentor routes
  app.get('/api/mentors', isAuthenticated, async (req: any, res) => {
    try {
      const { search, location } = req.query;
      const mentors = await storage.getMentors(
        search as string | undefined,
        location as string | undefined
      );
      
      // Fetch user data for each mentor
      const mentorsWithUsers = await Promise.all(
        mentors.map(async (mentor) => {
          if (mentor.userId) {
            const user = await storage.getUser(mentor.userId);
            return { ...mentor, user };
          }
          return mentor;
        })
      );
      
      res.json(mentorsWithUsers);
    } catch (error) {
      console.error("Error fetching mentors:", error);
      res.status(500).json({ message: "Failed to fetch mentors" });
    }
  });

  app.get('/api/mentors/:id', isAuthenticated, async (req: any, res) => {
    try {
      const mentor = await storage.getMentor(req.params.id);
      if (!mentor) {
        return res.status(404).json({ message: "Mentor not found" });
      }
      
      let user = null;
      if (mentor.userId) {
        user = await storage.getUser(mentor.userId);
      }
      
      res.json({ ...mentor, user });
    } catch (error) {
      console.error("Error fetching mentor:", error);
      res.status(500).json({ message: "Failed to fetch mentor" });
    }
  });

  app.post('/api/mentors', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertMentorSchema.parse(req.body);
      const mentor = await storage.createMentor(validatedData);
      res.status(201).json(mentor);
    } catch (error) {
      console.error("Error creating mentor:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid mentor data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create mentor" });
    }
  });

  // Conversation routes
  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      
      // Fetch participant data for each conversation
      const conversationsWithParticipants = await Promise.all(
        conversations.map(async (conversation) => {
          const [participant1, participant2] = await Promise.all([
            storage.getUser(conversation.participant1Id),
            storage.getUser(conversation.participant2Id),
          ]);
          
          // Get last message
          const messages = await storage.getMessages(conversation.id);
          const lastMessage = messages[messages.length - 1];
          
          // Count unread messages
          const unreadCount = messages.filter(
            m => m.senderId !== userId && !m.read
          ).length;
          
          return {
            ...conversation,
            participant1,
            participant2,
            lastMessage,
            unreadCount,
          };
        })
      );
      
      res.json(conversationsWithParticipants);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const conversationSchema = z.object({
        participantId: z.string().min(1, "Participant ID is required"),
      });
      const { participantId } = conversationSchema.parse(req.body);
      
      // Check if conversation already exists
      let conversation = await storage.findConversation(userId, participantId);
      
      if (!conversation) {
        conversation = await storage.createConversation(userId, participantId);
      }
      
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid conversation data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get('/api/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = req.params.id;
      
      // Verify user is part of conversation
      const conversation = await storage.getConversation(conversationId);
      if (!conversation || 
          (conversation.participant1Id !== userId && conversation.participant2Id !== userId)) {
        return res.status(403).json({ message: "Not authorized to view this conversation" });
      }
      
      const messages = await storage.getMessages(conversationId);
      
      // Fetch sender data for each message
      const messagesWithSenders = await Promise.all(
        messages.map(async (message) => {
          const sender = await storage.getUser(message.senderId);
          return { ...message, sender };
        })
      );
      
      // Mark messages as read
      await storage.markMessagesAsRead(conversationId, userId);
      
      res.json(messagesWithSenders);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = req.params.id;
      
      // Validate request body
      const messageSchema = z.object({
        content: z.string().min(1, "Message cannot be empty"),
      });
      const { content } = messageSchema.parse(req.body);
      
      // Verify user is part of conversation
      const conversation = await storage.getConversation(conversationId);
      if (!conversation || 
          (conversation.participant1Id !== userId && conversation.participant2Id !== userId)) {
        return res.status(403).json({ message: "Not authorized to send messages in this conversation" });
      }
      
      const message = await storage.createMessage({
        conversationId,
        senderId: userId,
        content,
      });
      
      // Send real-time update via WebSocket
      const recipientId = conversation.participant1Id === userId 
        ? conversation.participant2Id 
        : conversation.participant1Id;
      
      const recipientWs = wsClients.get(recipientId);
      if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
        recipientWs.send(JSON.stringify({
          type: 'new_message',
          message,
          conversationId,
        }));
      }
      
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Community routes
  app.get('/api/communities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { search } = req.query;
      const communities = await storage.getCommunities(search as string | undefined);
      
      // Get user's community memberships
      const userCommunityIds = await storage.getUserCommunities(userId);
      
      const communitiesWithMembership = communities.map(community => ({
        ...community,
        isMember: userCommunityIds.includes(community.id),
      }));
      
      res.json(communitiesWithMembership);
    } catch (error) {
      console.error("Error fetching communities:", error);
      res.status(500).json({ message: "Failed to fetch communities" });
    }
  });

  app.get('/api/communities/:id', isAuthenticated, async (req: any, res) => {
    try {
      const community = await storage.getCommunity(req.params.id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      res.json(community);
    } catch (error) {
      console.error("Error fetching community:", error);
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  app.post('/api/communities', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertCommunitySchema.parse(req.body);
      const community = await storage.createCommunity(validatedData);
      res.status(201).json(community);
    } catch (error) {
      console.error("Error creating community:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid community data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create community" });
    }
  });

  app.post('/api/communities/:id/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const communityId = req.params.id;
      
      await storage.joinCommunity(communityId, userId);
      res.status(201).json({ message: "Joined community successfully" });
    } catch (error) {
      console.error("Error joining community:", error);
      res.status(500).json({ message: "Failed to join community" });
    }
  });

  app.delete('/api/communities/:id/leave', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const communityId = req.params.id;
      
      await storage.leaveCommunity(communityId, userId);
      res.json({ message: "Left community successfully" });
    } catch (error) {
      console.error("Error leaving community:", error);
      res.status(500).json({ message: "Failed to leave community" });
    }
  });

  // Resource routes (Knowledge Base)
  app.get('/api/resources', isAuthenticated, async (req: any, res) => {
    try {
      const { category, search } = req.query;
      const resources = await storage.getResources(category, search);
      res.json(resources);
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.get('/api/resources/:id', isAuthenticated, async (req: any, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      
      // Increment view count
      await storage.incrementResourceViews(req.params.id);
      
      res.json(resource);
    } catch (error) {
      console.error("Error fetching resource:", error);
      res.status(500).json({ message: "Failed to fetch resource" });
    }
  });

  app.post('/api/resources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Validate request body (excluding author fields which we add server-side)
      const resourceSchema = insertResourceSchema.omit({ 
        authorId: true, 
        authorName: true 
      });
      const resourceData = resourceSchema.parse(req.body);
      
      // Add author information
      const resource = await storage.createResource({
        ...resourceData,
        authorId: userId,
        authorName: user ? `${user.firstName} ${user.lastName}` : undefined,
      });
      
      res.status(201).json(resource);
    } catch (error) {
      console.error("Error creating resource:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid resource data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create resource" });
    }
  });

  // Partner routes
  app.get('/api/partners', isAuthenticated, async (req: any, res) => {
    try {
      const { status, type } = req.query;
      const partners = await storage.getPartners(status, type);
      res.json(partners);
    } catch (error) {
      console.error("Error fetching partners:", error);
      res.status(500).json({ message: "Failed to fetch partners" });
    }
  });

  app.get('/api/partners/:id', isAuthenticated, async (req: any, res) => {
    try {
      const partner = await storage.getPartner(req.params.id);
      if (!partner) {
        return res.status(404).json({ message: "Partner not found" });
      }
      res.json(partner);
    } catch (error) {
      console.error("Error fetching partner:", error);
      res.status(500).json({ message: "Failed to fetch partner" });
    }
  });

  app.post('/api/partners', isAuthenticated, async (req: any, res) => {
    try {
      // Validate request body
      const partnerData = insertPartnerSchema.parse(req.body);
      
      const partner = await storage.createPartner(partnerData);
      
      res.status(201).json(partner);
    } catch (error) {
      console.error("Error creating partner:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid partner data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create partner" });
    }
  });

  app.get('/api/profile/partner', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const partner = await storage.getUserPartnerAffiliation(userId);
      res.json(partner || null);
    } catch (error) {
      console.error("Error fetching user partner affiliation:", error);
      res.status(500).json({ message: "Failed to fetch partner affiliation" });
    }
  });

  // Friend routes
  app.get('/api/friends', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const friends = await storage.getFriends(userId);
      res.json(friends);
    } catch (error) {
      console.error("Error fetching friends:", error);
      res.status(500).json({ message: "Failed to fetch friends" });
    }
  });

  app.get('/api/friends/requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requests = await storage.getPendingFriendRequests(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching friend requests:", error);
      res.status(500).json({ message: "Failed to fetch friend requests" });
    }
  });

  app.get('/api/friends/sent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requests = await storage.getSentFriendRequests(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching sent requests:", error);
      res.status(500).json({ message: "Failed to fetch sent requests" });
    }
  });

  app.get('/api/users/search', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.json([]);
      }
      const users = await storage.searchUsers(q, userId);
      res.json(users);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  app.post('/api/friends/request', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { addresseeId } = req.body;
      
      if (!addresseeId) {
        return res.status(400).json({ message: "addresseeId is required" });
      }
      
      if (addresseeId === userId) {
        return res.status(400).json({ message: "Cannot send friend request to yourself" });
      }
      
      // Check if friendship already exists
      const existing = await storage.getFriendship(userId, addresseeId);
      if (existing) {
        return res.status(400).json({ message: "Friend request already exists or you are already friends" });
      }
      
      const friendship = await storage.sendFriendRequest(userId, addresseeId);
      res.status(201).json(friendship);
    } catch (error) {
      console.error("Error sending friend request:", error);
      res.status(500).json({ message: "Failed to send friend request" });
    }
  });

  app.post('/api/friends/:id/accept', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const friendship = await storage.getFriendshipById(id);
      if (!friendship) {
        return res.status(404).json({ message: "Friend request not found" });
      }
      
      // Only the addressee can accept
      if (friendship.addresseeId !== userId) {
        return res.status(403).json({ message: "Not authorized to accept this request" });
      }
      
      const updated = await storage.updateFriendshipStatus(id, "accepted");
      res.json(updated);
    } catch (error) {
      console.error("Error accepting friend request:", error);
      res.status(500).json({ message: "Failed to accept friend request" });
    }
  });

  app.post('/api/friends/:id/decline', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const friendship = await storage.getFriendshipById(id);
      if (!friendship) {
        return res.status(404).json({ message: "Friend request not found" });
      }
      
      // Only the addressee can decline
      if (friendship.addresseeId !== userId) {
        return res.status(403).json({ message: "Not authorized to decline this request" });
      }
      
      const updated = await storage.updateFriendshipStatus(id, "declined");
      res.json(updated);
    } catch (error) {
      console.error("Error declining friend request:", error);
      res.status(500).json({ message: "Failed to decline friend request" });
    }
  });

  app.delete('/api/friends/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const friendship = await storage.getFriendshipById(id);
      if (!friendship) {
        return res.status(404).json({ message: "Friendship not found" });
      }
      
      // Only participants can delete
      if (friendship.requesterId !== userId && friendship.addresseeId !== userId) {
        return res.status(403).json({ message: "Not authorized to remove this friend" });
      }
      
      await storage.deleteFriendship(id);
      res.json({ message: "Friend removed" });
    } catch (error) {
      console.error("Error removing friend:", error);
      res.status(500).json({ message: "Failed to remove friend" });
    }
  });

  // Get friendship status between current user and another user
  app.get('/api/friends/status/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const { userId } = req.params;
      
      const friendship = await storage.getFriendship(currentUserId, userId);
      res.json(friendship || null);
    } catch (error) {
      console.error("Error checking friendship status:", error);
      res.status(500).json({ message: "Failed to check friendship status" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws, req) => {
    let userId: string | null = null;

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'auth') {
          userId = message.userId;
          if (userId) {
            wsClients.set(userId, ws);
          }
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    });

    ws.on('close', () => {
      if (userId) {
        wsClients.delete(userId);
      }
    });
  });

  return httpServer;
}
