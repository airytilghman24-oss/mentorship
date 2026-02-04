import {
  users,
  jobs,
  trainingPrograms,
  mentors,
  conversations,
  messages,
  communities,
  communityMembers,
  jobApplications,
  resources,
  partners,
  userPartners,
  friendships,
  type User,
  type UpsertUser,
  type Job,
  type InsertJob,
  type TrainingProgram,
  type InsertTrainingProgram,
  type Mentor,
  type InsertMentor,
  type Conversation,
  type Message,
  type InsertMessage,
  type Community,
  type InsertCommunity,
  type CommunityMember,
  type JobApplication,
  type InsertJobApplication,
  type Resource,
  type InsertResource,
  type Partner,
  type InsertPartner,
  type UserPartner,
  type InsertUserPartner,
  type Friendship,
  type InsertFriendship,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ilike, sql, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, data: Partial<User>): Promise<User>;
  getUsersWithUpcomingBirthdays(): Promise<User[]>;

  // Job operations
  getJobs(search?: string, location?: string): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  
  // Training program operations
  getTrainingPrograms(search?: string): Promise<TrainingProgram[]>;
  getTrainingProgram(id: string): Promise<TrainingProgram | undefined>;
  createTrainingProgram(program: InsertTrainingProgram): Promise<TrainingProgram>;
  
  // Mentor operations
  getMentors(search?: string, location?: string): Promise<Mentor[]>;
  getMentor(id: string): Promise<Mentor | undefined>;
  createMentor(mentor: InsertMentor): Promise<Mentor>;
  
  // Conversation operations
  getConversations(userId: string): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(participant1Id: string, participant2Id: string): Promise<Conversation>;
  findConversation(user1Id: string, user2Id: string): Promise<Conversation | undefined>;
  
  // Message operations
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  
  // Community operations
  getCommunities(search?: string): Promise<Community[]>;
  getCommunity(id: string): Promise<Community | undefined>;
  createCommunity(community: InsertCommunity): Promise<Community>;
  joinCommunity(communityId: string, userId: string): Promise<void>;
  leaveCommunity(communityId: string, userId: string): Promise<void>;
  getUserCommunities(userId: string): Promise<string[]>;
  
  // Job application operations
  createJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  getUserApplications(userId: string): Promise<JobApplication[]>;
  
  // Resource operations
  getResources(category?: string, search?: string): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  incrementResourceViews(id: string): Promise<void>;
  
  // Partner operations
  getPartners(status?: string, type?: string): Promise<Partner[]>;
  getPartner(id: string): Promise<Partner | undefined>;
  createPartner(partner: InsertPartner): Promise<Partner>;
  updatePartnerStatus(id: string, status: string): Promise<Partner>;
  incrementPartnerReferrals(id: string): Promise<void>;
  
  // User-Partner operations
  getUserPartnerAffiliation(userId: string): Promise<Partner | undefined>;
  createUserPartnerAffiliation(affiliation: InsertUserPartner): Promise<UserPartner>;
  
  // Friendship operations
  sendFriendRequest(requesterId: string, addresseeId: string): Promise<Friendship>;
  getFriendship(user1Id: string, user2Id: string): Promise<Friendship | undefined>;
  getFriendshipById(id: string): Promise<Friendship | undefined>;
  updateFriendshipStatus(id: string, status: string): Promise<Friendship>;
  getFriends(userId: string): Promise<User[]>;
  getPendingFriendRequests(userId: string): Promise<(Friendship & { requester: User })[]>;
  getSentFriendRequests(userId: string): Promise<(Friendship & { addressee: User })[]>;
  searchUsers(query: string, currentUserId: string): Promise<User[]>;
  deleteFriendship(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUsersWithUpcomingBirthdays(): Promise<User[]> {
    const today = new Date();
    const sevenDaysFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    // Get users with birthdays (using SQL for date comparison)
    const result = await db
      .select()
      .from(users)
      .where(sql`${users.birthday} IS NOT NULL`)
      .orderBy(users.birthday);
    
    // Filter in memory for upcoming birthdays
    return result.filter(user => {
      if (!user.birthday) return false;
      const birthday = new Date(user.birthday);
      const thisYearBirthday = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate());
      return thisYearBirthday >= today && thisYearBirthday <= sevenDaysFromNow;
    });
  }

  // Job operations
  async getJobs(search?: string, location?: string): Promise<Job[]> {
    let query = db.select().from(jobs);
    
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(jobs.title, `%${search}%`),
          ilike(jobs.company, `%${search}%`),
          ilike(jobs.description, `%${search}%`)
        )
      );
    }
    if (location) {
      conditions.push(ilike(jobs.location, `%${location}%`));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    return await query.orderBy(desc(jobs.postedAt));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async createJob(jobData: InsertJob): Promise<Job> {
    const [job] = await db.insert(jobs).values(jobData).returning();
    return job;
  }

  // Training program operations
  async getTrainingPrograms(search?: string): Promise<TrainingProgram[]> {
    let query = db.select().from(trainingPrograms);
    
    if (search) {
      query = query.where(
        or(
          ilike(trainingPrograms.title, `%${search}%`),
          ilike(trainingPrograms.organization, `%${search}%`),
          ilike(trainingPrograms.description, `%${search}%`)
        )
      ) as any;
    }
    
    return await query.orderBy(desc(trainingPrograms.createdAt));
  }

  async getTrainingProgram(id: string): Promise<TrainingProgram | undefined> {
    const [program] = await db.select().from(trainingPrograms).where(eq(trainingPrograms.id, id));
    return program;
  }

  async createTrainingProgram(programData: InsertTrainingProgram): Promise<TrainingProgram> {
    const [program] = await db.insert(trainingPrograms).values(programData).returning();
    return program;
  }

  // Mentor operations
  async getMentors(search?: string, location?: string): Promise<Mentor[]> {
    let query = db.select().from(mentors);
    
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(mentors.title, `%${search}%`),
          ilike(mentors.bio, `%${search}%`)
        )
      );
    }
    if (location) {
      conditions.push(ilike(mentors.location, `%${location}%`));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    return await query.orderBy(desc(mentors.rating), desc(mentors.createdAt));
  }

  async getMentor(id: string): Promise<Mentor | undefined> {
    const [mentor] = await db.select().from(mentors).where(eq(mentors.id, id));
    return mentor;
  }

  async createMentor(mentorData: InsertMentor): Promise<Mentor> {
    const [mentor] = await db.insert(mentors).values(mentorData).returning();
    return mentor;
  }

  // Conversation operations
  async getConversations(userId: string): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(
        or(
          eq(conversations.participant1Id, userId),
          eq(conversations.participant2Id, userId)
        )
      )
      .orderBy(desc(conversations.lastMessageAt));
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  }

  async createConversation(participant1Id: string, participant2Id: string): Promise<Conversation> {
    const [conversation] = await db
      .insert(conversations)
      .values({ participant1Id, participant2Id })
      .returning();
    return conversation;
  }

  async findConversation(user1Id: string, user2Id: string): Promise<Conversation | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(
        or(
          and(eq(conversations.participant1Id, user1Id), eq(conversations.participant2Id, user2Id)),
          and(eq(conversations.participant1Id, user2Id), eq(conversations.participant2Id, user1Id))
        )
      );
    return conversation;
  }

  // Message operations
  async getMessages(conversationId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(messageData).returning();
    
    // Update conversation's lastMessageAt
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, messageData.conversationId));
    
    return message;
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ read: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          sql`${messages.senderId} != ${userId}`
        )
      );
  }

  // Community operations
  async getCommunities(search?: string): Promise<Community[]> {
    let query = db.select().from(communities);
    
    if (search) {
      query = query.where(
        or(
          ilike(communities.name, `%${search}%`),
          ilike(communities.description, `%${search}%`),
          ilike(communities.category, `%${search}%`)
        )
      ) as any;
    }
    
    return await query.orderBy(desc(communities.memberCount), desc(communities.createdAt));
  }

  async getCommunity(id: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.id, id));
    return community;
  }

  async createCommunity(communityData: InsertCommunity): Promise<Community> {
    const [community] = await db.insert(communities).values(communityData).returning();
    return community;
  }

  async joinCommunity(communityId: string, userId: string): Promise<void> {
    await db.insert(communityMembers).values({ communityId, userId });
    await db
      .update(communities)
      .set({ memberCount: sql`${communities.memberCount} + 1` })
      .where(eq(communities.id, communityId));
  }

  async leaveCommunity(communityId: string, userId: string): Promise<void> {
    await db
      .delete(communityMembers)
      .where(
        and(
          eq(communityMembers.communityId, communityId),
          eq(communityMembers.userId, userId)
        )
      );
    await db
      .update(communities)
      .set({ memberCount: sql`${communities.memberCount} - 1` })
      .where(eq(communities.id, communityId));
  }

  async getUserCommunities(userId: string): Promise<string[]> {
    const memberships = await db
      .select({ communityId: communityMembers.communityId })
      .from(communityMembers)
      .where(eq(communityMembers.userId, userId));
    return memberships.map(m => m.communityId);
  }

  // Job application operations
  async createJobApplication(applicationData: InsertJobApplication): Promise<JobApplication> {
    const [application] = await db.insert(jobApplications).values(applicationData).returning();
    return application;
  }

  async getUserApplications(userId: string): Promise<JobApplication[]> {
    return await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.userId, userId))
      .orderBy(desc(jobApplications.appliedAt));
  }

  // Resource operations
  async getResources(category?: string, search?: string): Promise<Resource[]> {
    let query = db.select().from(resources);
    
    const conditions = [];
    if (category) {
      conditions.push(eq(resources.category, category));
    }
    if (search) {
      conditions.push(
        or(
          ilike(resources.title, `%${search}%`),
          ilike(resources.description, `%${search}%`)
        )
      );
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    return await query.orderBy(desc(resources.createdAt));
  }

  async getResource(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource;
  }

  async createResource(resourceData: InsertResource): Promise<Resource> {
    const [resource] = await db.insert(resources).values(resourceData).returning();
    return resource;
  }

  async incrementResourceViews(id: string): Promise<void> {
    await db
      .update(resources)
      .set({ views: sql`${resources.views} + 1` })
      .where(eq(resources.id, id));
  }

  // Partner operations
  async getPartners(status?: string, type?: string): Promise<Partner[]> {
    let query = db.select().from(partners);
    
    const conditions = [];
    if (status) {
      conditions.push(eq(partners.status, status));
    }
    if (type) {
      conditions.push(eq(partners.type, type));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    return await query.orderBy(desc(partners.createdAt));
  }

  async getPartner(id: string): Promise<Partner | undefined> {
    const [partner] = await db.select().from(partners).where(eq(partners.id, id));
    return partner;
  }

  async createPartner(partnerData: InsertPartner): Promise<Partner> {
    const [partner] = await db.insert(partners).values(partnerData).returning();
    return partner;
  }

  async updatePartnerStatus(id: string, status: string): Promise<Partner> {
    const approvedAt = status === 'active' ? new Date() : null;
    const [partner] = await db
      .update(partners)
      .set({ status, approvedAt: approvedAt as any })
      .where(eq(partners.id, id))
      .returning();
    return partner;
  }

  async incrementPartnerReferrals(id: string): Promise<void> {
    await db
      .update(partners)
      .set({ referralCount: sql`${partners.referralCount} + 1` })
      .where(eq(partners.id, id));
  }

  // User-Partner operations
  async getUserPartnerAffiliation(userId: string): Promise<Partner | undefined> {
    const affiliations = await db
      .select({ partner: partners })
      .from(userPartners)
      .innerJoin(partners, eq(userPartners.partnerId, partners.id))
      .where(eq(userPartners.userId, userId))
      .limit(1);
    
    return affiliations[0]?.partner;
  }

  async createUserPartnerAffiliation(affiliationData: InsertUserPartner): Promise<UserPartner> {
    const [affiliation] = await db.insert(userPartners).values(affiliationData).returning();
    
    // Increment partner referral count
    if (affiliationData.partnerId) {
      await this.incrementPartnerReferrals(affiliationData.partnerId);
    }
    
    return affiliation;
  }

  // Friendship operations
  async sendFriendRequest(requesterId: string, addresseeId: string): Promise<Friendship> {
    const [friendship] = await db
      .insert(friendships)
      .values({ requesterId, addresseeId })
      .returning();
    return friendship;
  }

  async getFriendship(user1Id: string, user2Id: string): Promise<Friendship | undefined> {
    const [friendship] = await db
      .select()
      .from(friendships)
      .where(
        or(
          and(eq(friendships.requesterId, user1Id), eq(friendships.addresseeId, user2Id)),
          and(eq(friendships.requesterId, user2Id), eq(friendships.addresseeId, user1Id))
        )
      );
    return friendship;
  }

  async getFriendshipById(id: string): Promise<Friendship | undefined> {
    const [friendship] = await db.select().from(friendships).where(eq(friendships.id, id));
    return friendship;
  }

  async updateFriendshipStatus(id: string, status: string): Promise<Friendship> {
    const [friendship] = await db
      .update(friendships)
      .set({ status, updatedAt: new Date() })
      .where(eq(friendships.id, id))
      .returning();
    return friendship;
  }

  async getFriends(userId: string): Promise<User[]> {
    // Get all accepted friendships where user is either requester or addressee
    const friendshipList = await db
      .select()
      .from(friendships)
      .where(
        and(
          eq(friendships.status, "accepted"),
          or(
            eq(friendships.requesterId, userId),
            eq(friendships.addresseeId, userId)
          )
        )
      );

    // Get the other user's ID from each friendship
    const friendIds = friendshipList.map(f => 
      f.requesterId === userId ? f.addresseeId : f.requesterId
    );

    if (friendIds.length === 0) return [];

    // Fetch all friend users
    const friends = await db
      .select()
      .from(users)
      .where(sql`${users.id} IN (${sql.join(friendIds.map(id => sql`${id}`), sql`, `)})`);

    return friends;
  }

  async getPendingFriendRequests(userId: string): Promise<(Friendship & { requester: User })[]> {
    const requests = await db
      .select()
      .from(friendships)
      .where(
        and(
          eq(friendships.addresseeId, userId),
          eq(friendships.status, "pending")
        )
      )
      .orderBy(desc(friendships.createdAt));

    // Fetch requester details
    const result = [];
    for (const request of requests) {
      const requester = await this.getUser(request.requesterId);
      if (requester) {
        result.push({ ...request, requester });
      }
    }
    return result;
  }

  async getSentFriendRequests(userId: string): Promise<(Friendship & { addressee: User })[]> {
    const requests = await db
      .select()
      .from(friendships)
      .where(
        and(
          eq(friendships.requesterId, userId),
          eq(friendships.status, "pending")
        )
      )
      .orderBy(desc(friendships.createdAt));

    // Fetch addressee details
    const result = [];
    for (const request of requests) {
      const addressee = await this.getUser(request.addresseeId);
      if (addressee) {
        result.push({ ...request, addressee });
      }
    }
    return result;
  }

  async searchUsers(query: string, currentUserId: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        and(
          sql`${users.id} != ${currentUserId}`,
          or(
            ilike(users.firstName, `%${query}%`),
            ilike(users.lastName, `%${query}%`),
            ilike(users.email, `%${query}%`)
          )
        )
      )
      .limit(20);
  }

  async deleteFriendship(id: string): Promise<void> {
    await db.delete(friendships).where(eq(friendships.id, id));
  }
}

export const storage = new DatabaseStorage();
