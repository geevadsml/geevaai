# Overview

GeevaAI is a full-stack chat application built with React and Express that enables real-time conversations with an AI assistant, deployed on Replit. The application features a modern chat interface with conversation management, message history, and AI-powered responses using open-source models through Hugging Face's OpenAI-compatible API. The frontend uses shadcn/ui components with Tailwind CSS for a polished user experience, while the backend provides REST API endpoints for managing conversations and messages.

# User Preferences

Preferred communication style: Simple, everyday language.
Authentication: User requested email-based authentication system instead of demo authentication.
Domain: Using Replit development domain (.replit.dev) for deployment.

# System Architecture

## Frontend Architecture
The client is built as a React single-page application using Vite as the build tool. The architecture follows modern React patterns with TypeScript for type safety.

**Component Structure:**
- Uses shadcn/ui component library for consistent UI elements
- Custom components for chat-specific functionality (ChatInterface, MessageBubble, Sidebar, TypingIndicator)
- React Router (wouter) for client-side routing
- Tailwind CSS for styling with custom design tokens

**State Management:**
- TanStack Query (React Query) for server state management and caching
- Local component state for UI interactions
- Custom hooks for mobile responsiveness and toast notifications

**Key Design Decisions:**
- Component composition pattern for reusable UI elements
- Separation of concerns between UI components and business logic
- Responsive design with mobile-first approach

## Backend Architecture
The server is built with Express.js following a RESTful API design pattern.

**API Structure:**
- `/api/conversations` - CRUD operations for conversation management
- `/api/conversations/:id/messages` - Message handling within conversations
- Middleware for request logging and error handling

**Core Services:**
- OpenAI integration service for AI response generation
- Storage abstraction layer with in-memory implementation
- Vite development server integration for hot module replacement

**Key Design Decisions:**
- Repository pattern with storage interface for data persistence flexibility
- Service layer abstraction for external API interactions
- Middleware-based request/response processing pipeline

## Data Storage
Currently implements an in-memory storage solution with a well-defined interface that can be easily swapped for persistent storage.

**Schema Design:**
- Conversations table with id, title, and timestamps
- Messages table with conversation relationships, content, and user/AI flags
- Drizzle ORM configured for PostgreSQL migration path

**Storage Interface:**
- Abstract storage interface (IStorage) for easy implementation switching
- Type-safe operations using Zod schema validation
- Prepared for PostgreSQL integration with existing Drizzle configuration

## Authentication and Authorization
The application uses session-based email/password authentication with bcrypt for password hashing. Users can register with email, first name, last name, and password. Session data is stored in memory for development with options for database storage in production.

# External Dependencies

## Database
- **Drizzle ORM**: Type-safe database toolkit configured for PostgreSQL
- **Neon Database**: Serverless PostgreSQL integration ready for production
- **connect-pg-simple**: PostgreSQL session store for future session management

## AI Services
- **Ollama Integration**: Local open-source model support (llama2, llama3, codellama, etc.)
- **OpenAI-Compatible APIs**: Support for external services like OpenRouter, LocalAI
- **Flexible Configuration**: Environment variable setup for different AI services
- **No API Keys Required**: Works completely offline with local Ollama installation

## Frontend Libraries
- **shadcn/ui**: Modern React component library built on Radix UI primitives
- **Radix UI**: Low-level UI primitives for accessibility and functionality
- **TanStack Query**: Server state management and caching solution
- **Tailwind CSS**: Utility-first CSS framework with custom design system

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment plugins and deployment support

## Utility Libraries
- **Zod**: Runtime type validation and schema definition
- **date-fns**: Date manipulation and formatting utilities
- **clsx & tailwind-merge**: Conditional CSS class management
- **wouter**: Lightweight client-side routing solution
