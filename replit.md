# SEO Meta Tag Analyzer

## Overview

This is a web-based SEO Meta Tag Analyzer tool that allows users to analyze and validate meta tags from any website URL. The application fetches HTML content from a given URL, extracts meta tags (Basic, Open Graph, and Twitter Card tags), validates them against SEO best practices, and presents the results with visual previews of how the page would appear in Google search results and social media platforms.

The application is built as a full-stack TypeScript project with a React frontend using shadcn/ui components and an Express backend for server-side HTML fetching and parsing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server, configured with custom path aliases
- **Wouter** for lightweight client-side routing (minimal overhead compared to React Router)

**UI Component System**
- **shadcn/ui** with Radix UI primitives for accessible, composable components
- **Tailwind CSS** for utility-first styling with custom design tokens
- Material Design-inspired aesthetic with developer tool precision (Chrome DevTools/Lighthouse style)
- Custom CSS variables system for theming with light/dark mode support

**State Management**
- **TanStack Query (React Query)** for server state management, data fetching, and caching
- **React Hook Form** with Zod validation for form state and validation
- Local component state with React hooks for UI interactions

**Design System**
- Typography: Inter for UI, JetBrains Mono for code/technical content
- Spacing system based on Tailwind's scale (2, 4, 6, 8)
- Responsive layouts with mobile-first approach
- Custom elevation system (`elevate-1`, `elevate-2`) for hover/active states

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for the API server
- Custom middleware for request logging and JSON parsing
- Development mode uses Vite middleware for HMR (Hot Module Replacement)

**API Design**
- RESTful endpoint: `POST /api/analyze` accepts URL and returns SEO analysis
- Request/response validation using Zod schemas from shared schema definitions
- Error handling with descriptive HTTP status codes and messages

**HTML Parsing & Analysis**
- **Cheerio** library for server-side DOM manipulation and meta tag extraction
- Fetch API with custom User-Agent for retrieving website HTML
- Validation logic for meta tag content length and optimal character ranges
- Categorized tag analysis: Basic SEO, Open Graph, Twitter Cards

**Validation Rules**
- Title: 50-60 characters optimal
- Description: 150-160 characters optimal
- Required vs recommended tags differentiated
- Status categorization: valid, warning, error, missing

### Data Storage Solutions

**Current Implementation**
- **In-Memory Storage** using a Map-based storage class (MemStorage)
- User entity schema defined with Drizzle ORM types
- Database configuration present for PostgreSQL via Neon serverless driver

**Database Schema Design**
- Drizzle ORM configured for PostgreSQL with schema definitions in `shared/schema.ts`
- Migration support configured via `drizzle.config.ts`
- Connection via `@neondatabase/serverless` for edge-compatible database access
- Session storage support via `connect-pg-simple` for PostgreSQL-backed sessions

**Note**: While the database infrastructure is configured, the current implementation uses in-memory storage. Database integration is ready for production deployment.

### External Dependencies

**Core Libraries**
- `cheerio` - Server-side HTML parsing and DOM manipulation
- `drizzle-orm` - TypeScript ORM for database operations
- `@neondatabase/serverless` - PostgreSQL database driver for serverless environments
- `zod` - Schema validation library used across frontend and backend

**UI Framework**
- `@radix-ui/*` - Collection of unstyled, accessible component primitives (accordion, dialog, dropdown, select, tabs, toast, tooltip, etc.)
- `tailwindcss` - Utility-first CSS framework
- `class-variance-authority` - Variant management for component styling
- `clsx` & `tailwind-merge` - Utility for conditional className composition

**Frontend Utilities**
- `@tanstack/react-query` - Async state management and data fetching
- `react-hook-form` - Form state management
- `@hookform/resolvers` - Validation resolver for React Hook Form (integrates with Zod)
- `wouter` - Lightweight routing library
- `date-fns` - Date manipulation utilities
- `lucide-react` - Icon library

**Development Tools**
- `@replit/vite-plugin-runtime-error-modal` - Development error overlay
- `@replit/vite-plugin-cartographer` - Replit-specific development tooling
- `@replit/vite-plugin-dev-banner` - Development environment indicator

**Build & Deployment**
- `vite` - Frontend build tool and dev server
- `esbuild` - Fast JavaScript bundler for server code
- `tsx` - TypeScript execution for development server
- Production build outputs to `dist/` directory with static assets in `dist/public/`

**API Integration Pattern**
- Custom `apiRequest` wrapper in query client for standardized fetch calls
- Credentials included for session-based authentication support
- Centralized error handling with HTTP status code checking