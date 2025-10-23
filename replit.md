# Resilient Youth of Tomorrow - Career Development Platform

## Overview

Resilient Youth of Tomorrow is a mobile-first career development platform designed to help youth and young adults find jobs, access training programs, connect with mentors, and build community connections. The application combines professional networking features with youth-focused design principles to create an empowering and accessible experience.

The platform serves as a comprehensive career development ecosystem where users can:
- Browse and apply for location-based job opportunities
- Discover training programs, workshops, and certifications
- Find and message mentors in their field of interest
- Join communities and connect with peers
- Build and manage their professional profile
- Celebrate milestones like birthdays with the community

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query for server state management and data fetching

**UI Component System:**
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Mobile-first responsive design optimized for iOS
- Custom CSS variables for theming (supports light/dark modes)
- Design system following "Reference-Based Hybrid" approach inspired by LinkedIn, Indeed, and Discord

**State Management:**
- TanStack Query for server state, caching, and API synchronization
- React hooks for local component state
- WebSocket integration for real-time messaging updates

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript for API routing
- HTTP server with WebSocket support for real-time features
- Session-based authentication using express-session

**Authentication & Authorization:**
- Replit OpenID Connect (OIDC) integration for user authentication
- Passport.js strategy for OIDC authentication flow
- Session management with PostgreSQL-backed session store
- Per-request authentication middleware for protected routes

**API Design:**
- RESTful API endpoints organized by resource type
- Consistent error handling with appropriate HTTP status codes
- Request validation using Zod schemas
- Support for query parameters (search, location filtering)

**Real-Time Communication:**
- WebSocket server for live messaging features
- Client tracking map for managing active WebSocket connections
- Automatic message broadcasting to conversation participants

### Data Storage Solutions

**Database:**
- PostgreSQL as the primary relational database
- Neon serverless PostgreSQL for managed hosting
- Connection pooling for efficient database connections

**ORM & Schema:**
- Drizzle ORM for type-safe database queries
- Schema-first approach with TypeScript types generated from database schema
- Zod integration for runtime validation of database inputs

**Data Models:**
- Users: Profile information, authentication data, personal details
- Jobs: Job listings with company info, location, requirements, salary
- Training Programs: Educational opportunities with type, duration, capacity
- Mentors: Mentor profiles linked to user accounts with expertise areas
- Messages & Conversations: One-to-one messaging system with read tracking
- Communities: Group spaces with membership tracking
- Job Applications: User job application tracking
- Sessions: Secure session storage for authentication state

**Schema Relationships:**
- User-to-Mentor (one-to-one relationship)
- Conversation-to-Users (many-to-many through participants)
- Message-to-Conversation (one-to-many)
- Community-to-Members (many-to-many through community_members)
- User-to-JobApplications (one-to-many)

### External Dependencies

**Authentication Service:**
- Replit OIDC Provider for user authentication
- Handles user identity, session management, and secure login flow

**Database Service:**
- Neon Serverless PostgreSQL for managed database hosting
- WebSocket support for Drizzle ORM connections

**Frontend Libraries:**
- Radix UI: Accessible component primitives for UI elements
- React Hook Form: Form state management with validation
- date-fns: Date manipulation and formatting utilities
- Lucide React: Icon library for consistent iconography

**Development Tools:**
- Replit-specific plugins for development experience (cartographer, dev-banner, runtime-error-modal)
- TypeScript for compile-time type checking
- ESBuild for server-side bundling in production

**Session Storage:**
- connect-pg-simple: PostgreSQL session store for express-session
- Ensures session persistence across server restarts

**Real-Time Communication:**
- ws (WebSocket): Native WebSocket implementation for real-time messaging
- Separate WebSocket connections per client with user ID tracking