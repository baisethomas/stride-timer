# Run Walk Run - Interval Training App

## Overview

Run Walk Run is a progressive web application (PWA) designed for interval training workouts that alternate between running and walking phases. The application provides a customizable timer system with audio feedback, workout session tracking, and user preference management. Built as a full-stack application with a React frontend and Express backend, it offers both web and mobile-like experiences through PWA capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Routing**: Wouter for lightweight client-side routing with three main pages (Home, Workout, Summary)
- **State Management**: TanStack Query for server state management with custom hooks for workout logic and audio control
- **Styling**: Tailwind CSS with shadcn/ui component library providing a consistent design system
- **PWA Features**: Service worker implementation for offline functionality, manifest.json for app-like installation

### Backend Architecture
- **Framework**: Express.js with TypeScript providing REST API endpoints
- **Development Setup**: Vite integration for hot module replacement and development tooling
- **API Design**: RESTful endpoints for workout sessions and preferences management
- **Storage Abstraction**: Interface-based storage system with in-memory implementation (designed for future database integration)

### Data Layer
- **Database ORM**: Drizzle ORM configured for PostgreSQL with migration support
- **Schema Definition**: Centralized schema in shared directory with Zod validation
- **Database Provider**: Neon serverless PostgreSQL for cloud-hosted database
- **Session Management**: PostgreSQL session store with connect-pg-simple

### Core Features
- **Workout Timer**: Custom React hook managing interval phases, countdown logic, and workout progression
- **Audio System**: Web Audio API integration for phase transition sounds and countdown alerts
- **Session Tracking**: Complete workout history with duration, rounds completed, and performance metrics
- **User Preferences**: Persistent settings for workout duration, sound preferences, and vibration feedback

### External Dependencies

- **Database**: Neon PostgreSQL serverless database for production data storage
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **Audio**: Web Audio API for generating workout notification sounds
- **PWA**: Browser service worker APIs for offline functionality and app installation
- **Build Tools**: Vite for development server and build optimization
- **Deployment**: Designed for platforms supporting Node.js with PostgreSQL (Replit, Vercel, Railway)

### Design Patterns
- **Component Composition**: Radix UI + shadcn/ui pattern for building complex UI components
- **Custom Hooks**: Separation of concerns with hooks for workout logic, audio control, and mobile detection
- **Type Safety**: End-to-end TypeScript with shared schema validation between frontend and backend
- **Progressive Enhancement**: Core functionality works without JavaScript, enhanced with PWA features