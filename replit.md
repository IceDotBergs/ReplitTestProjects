# RetailPro Point of Sales System

## Overview

RetailPro is a modern point-of-sales (POS) system built as a full-stack web application. The system provides comprehensive retail management capabilities including product management, sales processing, transaction tracking, and analytics dashboard. It's designed to help retail businesses manage their inventory, process sales transactions, and gain insights into their business performance through data visualization and reporting.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Charts**: Chart.js with react-chartjs-2 for data visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Data Layer**: Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas shared between frontend and backend
- **Storage**: In-memory storage implementation with interface for future database integration
- **API Design**: RESTful API endpoints with consistent error handling

### Data Storage Solutions
- **Database**: PostgreSQL (configured via Drizzle) with Neon Database serverless driver
- **ORM**: Drizzle ORM with schema definitions in shared directory
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Schema**: Centralized database schema with auto-generated TypeScript types

### Development & Build Tools
- **Build System**: Vite for fast development and optimized production builds
- **Development**: Hot module replacement and runtime error overlay for enhanced developer experience
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Package Management**: npm with lockfile for dependency consistency

### Application Features
- **Product Management**: Complete CRUD operations for inventory with categories, pricing, stock tracking, and image URLs
- **Sales Processing**: Shopping cart functionality with real-time calculations, tax computation (8.5%), and transaction processing
- **Analytics Dashboard**: Sales statistics (daily/weekly), trending products analysis, and interactive sales charts using Chart.js
- **User Interface**: Responsive design with professional sidebar navigation, modal dialogs, and data tables
- **Real-time Updates**: Optimistic updates and query invalidation for immediate UI feedback
- **Sample Data**: Pre-loaded coffee shop products with realistic inventory and pricing

## Recent Changes (August 17, 2025)
- ✓ Fixed SelectItem component empty value errors in product filtering
- ✓ Implemented proper query parameter handling in API requests
- ✓ Resolved product loading issues in the Products management page
- ✓ Added comprehensive error handling and type safety throughout the application
- ✓ Successfully deployed with working dashboard, sales processing, and product management
- ✓ Fixed Reports tab with comprehensive analytics dashboard including charts and metrics
- ✓ Added Settings tab for POS customization (store name, currency, tax rate, localization)
- ✓ Added Philippine Peso (PHP) currency support with ₱ symbol

### Security & Performance
- **Type Safety**: End-to-end TypeScript with shared schemas for runtime validation
- **Error Handling**: Centralized error handling with user-friendly messages
- **Performance**: Query caching, lazy loading, and optimized bundle splitting
- **Responsive Design**: Mobile-first approach with adaptive layouts

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL provider for cloud database hosting
- **Drizzle Kit**: Database migration and schema management tool

### UI & Design System
- **Radix UI**: Headless UI components for accessibility and functionality
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Web fonts (Inter, DM Sans, Fira Code, Geist Mono) for typography

### Development Tools
- **Replit Integration**: Development environment with cartographer and runtime error modal
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer
- **ESBuild**: Fast bundler for production builds

### Data Visualization
- **Chart.js**: Canvas-based charting library for analytics dashboards
- **Date-fns**: Date utility library for time-based calculations

### Form & Validation
- **React Hook Form**: Performance-focused form library
- **Zod**: Schema validation library for runtime type checking
- **Class Variance Authority**: Utility for creating variant-based component APIs