# AI Prompt Finder

## Overview

AI Prompt Finder is a web application that analyzes uploaded media files (images, videos, PDFs) and generates optimized AI prompts tailored for different platforms including ChatGPT, Claude, Gemini, Canva AI, and Google Flow. The application uses OpenAI's GPT-5 model to analyze content and generate platform-specific prompts that users can copy and use directly.

The application follows a full-stack architecture with a React frontend and Express backend, featuring file upload capabilities, real-time analysis, and a history tracking system for previous analyses.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack Query** (React Query) for server state management and caching

**UI Components & Styling**
- **shadcn/ui** component library with Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Material Design 3** principles for visual hierarchy and elevation
- Custom theming system supporting light/dark modes via context provider
- Typography: Inter font family for UI, JetBrains Mono for code/prompts

**State Management**
- React Query for server state (analyses, API calls)
- React Context for theme and language preferences
- Local component state for UI interactions

**Key Features**
- File upload with drag-and-drop support (using react-dropzone)
- Real-time file preview for images, videos, and PDFs
- Multi-language support (English/Indonesian) with translation system
- Responsive design with mobile-first approach
- Analysis history sidebar with filtering and deletion

### Backend Architecture

**Server Framework**
- **Express.js** running on Node.js
- ESM module system throughout
- TypeScript for type safety

**File Processing Pipeline**
1. **Upload Layer**: Multer middleware handles multipart form data
   - 50MB file size limit
   - MIME type validation (JPEG, PNG, MP4, MOV, PDF)
   - In-memory storage for processing

2. **Processing Layer**: File-type specific handlers
   - **Images**: Sharp library for resizing (max 2048x2048) and JPEG conversion
   - **Videos**: FFmpeg for frame extraction at 50% timestamp
   - **PDFs**: pdf-parse for text extraction

3. **Analysis Layer**: OpenAI GPT-5 integration
   - Vision API for image/video frame analysis
   - Text completion for PDF content summarization
   - Generates platform-specific prompts for 5 AI platforms

**Data Storage**
- In-memory storage implementation (MemStorage class)
- Prepared for PostgreSQL migration with Drizzle ORM schema defined
- Analysis schema includes: id, fileName, fileType, fileSize, timestamp, summary, and prompts object

**API Endpoints**
- `GET /api/analyses` - Retrieve all analysis history
- `GET /api/analyses/:id` - Retrieve specific analysis
- `POST /api/analyze` - Upload and analyze file
- `DELETE /api/analyses/:id` - Delete specific analysis
- `DELETE /api/analyses` - Clear all history

### Database Schema (Drizzle ORM)

**analyses table**
- `id`: UUID primary key (auto-generated)
- `fileName`: Text, stores original filename
- `fileType`: Text, MIME type
- `fileSize`: Text, human-readable size
- `timestamp`: Timestamp with default now()
- `summary`: Text, AI-generated content summary
- `prompts`: JSONB, platform-specific prompts object

**Design Decisions**
- JSONB for prompts allows flexible schema for different platforms
- Timestamp for chronological sorting
- String-based file size for display purposes
- Schema designed for PostgreSQL via Neon serverless

### Development & Deployment

**Build Process**
- Client: Vite builds to `dist/public`
- Server: esbuild bundles to `dist/index.js`
- Separate development and production modes

**Environment Variables**
- `OPENAI_API_KEY`: Required for AI analysis
- `DATABASE_URL`: PostgreSQL connection (prepared for future use)
- `NODE_ENV`: development/production flag

**Development Tools**
- Replit-specific plugins for error overlay and dev banner
- Hot module replacement via Vite
- TypeScript compilation checking

## External Dependencies

### AI Services
- **OpenAI API** (GPT-5 model)
  - Vision API for image/video analysis
  - Chat completions for text/PDF processing
  - Requires API key authentication

### Media Processing
- **Sharp**: Image processing and optimization
- **FFmpeg** (ffmpeg-static): Video frame extraction
- **pdf-parse**: PDF text extraction

### Database
- **Neon Serverless PostgreSQL**: Prepared but not actively used
- **Drizzle ORM**: Database schema definition and migrations
- Currently using in-memory storage as fallback

### UI Libraries
- **Radix UI**: Headless component primitives (30+ components)
- **Lucide React**: Icon library
- **React Icons**: Additional icons (OpenAI, Google logos)
- **date-fns**: Date formatting with i18n support

### File Handling
- **Multer**: Multipart form data parsing
- **react-dropzone**: File upload UI

### Utilities
- **Zod**: Schema validation for API payloads
- **class-variance-authority**: Tailwind variant management
- **clsx/tailwind-merge**: Conditional class merging

### Development
- **Vite plugins**: Runtime error modal, cartographer, dev banner (Replit-specific)
- **tsx**: TypeScript execution for development server
- **esbuild**: Production bundling