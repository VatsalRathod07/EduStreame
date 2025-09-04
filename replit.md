# EduStream Online Learning Platform

## Overview

EduStream is a comprehensive online learning platform built for delivering interactive multimedia courses with real-time features. The platform provides course browsing, user authentication, secure purchases through a shopping cart system, video playback with progress tracking, and personalized dashboards. It's designed as a full-stack application with a React frontend and Express.js backend, featuring modern UI components and comprehensive course management capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the main user interface
- **Wouter** for client-side routing instead of React Router
- **Tailwind CSS** with shadcn/ui components for consistent design system
- **TanStack Query (React Query)** for server state management and API caching
- **React Hook Form** with Zod validation for form handling
- **Context API** for global state management (auth, cart, theme)

### Backend Architecture
- **Express.js** server with TypeScript for REST API endpoints
- **Drizzle ORM** for database operations with PostgreSQL
- **JWT-based authentication** with bcrypt for password hashing
- **Neon Database** as the PostgreSQL provider
- **Custom middleware** for request logging and error handling

### Database Design
- **PostgreSQL** with comprehensive schema including:
  - Users table with role-based access (students, instructors)
  - Courses with metadata, pricing, and categorization
  - Lessons linked to courses with video content support
  - Enrollments tracking user course participation
  - Shopping cart system for course purchases
  - Progress tracking for individual lesson completion
  - Reviews and ratings system

### Authentication & Authorization
- **JWT tokens** stored in localStorage with automatic refresh
- **Protected routes** using authentication middleware
- **Role-based access control** distinguishing students from instructors
- **Secure password hashing** using bcrypt

### Media & Content Management
- **Video player** component with custom controls and progress tracking
- **Course preview** system allowing users to sample content
- **Progress persistence** tracking watch time and completion status
- **Thumbnail and media asset** management through attached_assets

### State Management Strategy
- **Server state**: Managed through TanStack Query with automatic caching
- **Client state**: React Context for authentication, cart, and theme
- **Form state**: React Hook Form with Zod schema validation
- **Theme management**: Dark/light mode with localStorage persistence

### Development Workflow
- **Vite** for fast development builds and HMR
- **TypeScript** throughout the entire stack for type safety
- **Shared schema** definitions between client and server
- **Development logging** with custom middleware for API requests

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe database ORM with PostgreSQL support
- **bcrypt & jsonwebtoken**: Authentication and password security
- **wouter**: Lightweight client-side routing

### UI Framework
- **@radix-ui components**: Accessible headless UI primitives (dialogs, dropdowns, forms)
- **tailwindcss**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library built on Radix UI
- **lucide-react**: Icon library for consistent iconography

### Form & Validation
- **react-hook-form**: Performant form library with validation
- **@hookform/resolvers**: Integration with Zod for schema validation
- **zod**: TypeScript-first schema validation

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **eslint & prettier**: Code quality and formatting
- **@replit/vite-plugin-runtime-error-modal**: Development error handling

### Optional Integrations
- **chart.js**: Data visualization for learning analytics (referenced but not fully implemented)
- **Canvas API**: For future custom video overlays and interactive content
- **HTML5 Media APIs**: Advanced video playback controls and tracking