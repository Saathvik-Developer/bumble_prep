# BumblePrep - Project Analysis

## Project Overview

**BumblePrep** is a Next.js-based AI-powered interview preparation platform with a bee/honeycomb theme. The application provides users with interactive voice interviews using AI technology and comprehensive feedback systems.

### Application Name & Theme
- **Name**: BumblePrep
- **Tagline**: "Buzzing with interview preparation knowledge!"
- **Theme**: Bee/honeycomb themed with extensive bee-related terminology and visual design
- **Color Scheme**: Bright yellow (#FDD935) primary, black (#000000) secondary, with bee-inspired UI elements

## Technology Stack

### Core Framework & Runtime
- **Framework**: Next.js 15.2.4 (React 19.0.0) with App Router
- **Runtime**: Node.js
- **Language**: TypeScript 5.x
- **Package Manager**: npm (based on package-lock.json presence)

### UI & Styling
- **CSS Framework**: Tailwind CSS 4.x with Tailwind PostCSS
- **Design System**: Radix UI components (@radix-ui/react-*)
- **UI Components**: Custom button, form, input, label components in /components/ui/
- **Icons**: Lucide React
- **Fonts**: Poppins (primary), Montserrat (secondary) - Google Fonts
- **Animations**: Tailwind CSS animate, custom CSS animations
- **Theming**: Custom bee-themed color scheme with dark mode support

### AI & Voice Integration
- **Voice AI**: VAPI (Voice API) v2.2.7 for voice-based interviews
- **AI SDK**: Google Generative AI (@ai-sdk/google v1.2.14, ai v4.3.11)
- **Speech Recognition**: Deepgram Nova-2 (via VAPI)
- **Text-to-Speech**: ElevenLabs Sarah voice (via VAPI)
- **AI Model**: GPT-4 for interview questions and feedback generation

### Backend & Database
- **Database**: Firebase Firestore (Cloud Firestore)
- **Authentication**: Firebase Auth with custom session management
- **File Storage**: Firebase Storage + ImgBB (for image hosting)
- **Server Actions**: Next.js Server Actions for backend operations

### Form Management & Validation
- **Forms**: React Hook Form v7.55.0
- **Validation**: Zod v3.24.2 for schema validation
- **Resolvers**: @hookform/resolvers v4.1.3

### Utilities & Additional Features
- **Date Management**: Day.js v1.11.13
- **Notifications**: Sonner v2.0.2 for toast notifications
- **Styling Utilities**: clsx, tailwind-merge, class-variance-authority
- **State Management**: React built-in state (no external state management)

## Project Structure

### Directory Architecture
```
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes (sign-in, sign-up)
│   ├── (root)/            # Main application routes
│   │   ├── interview/     # Interview functionality
│   │   │   ├── [id]/     # Dynamic interview routes
│   │   │   └── page.tsx  # Interview generation page
│   │   ├── profile/      # User profile management
│   │   └── page.tsx      # Home page
│   ├── api/              # API routes
│   │   ├── user/         # User-related APIs
│   │   └── vapi/         # VAPI integration
│   ├── globals.css       # Global styles with bee theme
│   └── layout.tsx        # Root layout
├── components/           # React components
│   ├── ui/              # Reusable UI components
│   ├── agent.tsx        # Core AI agent component
│   ├── AuthForm.tsx     # Authentication forms
│   ├── Avatar.tsx       # User avatar management
│   └── InterviewCard.tsx # Interview display cards
├── lib/                 # Utility libraries
│   ├── actions/         # Server actions
│   │   ├── auth.action.ts    # Authentication logic
│   │   └── general.action.ts # Interview/feedback logic
│   ├── firebaseStorage.ts    # Firebase storage utilities
│   ├── imgbbStorage.ts       # ImgBB storage utilities
│   └── vapi.sdk.ts           # VAPI SDK configuration
├── firebase/            # Firebase configuration
│   ├── admin.ts         # Firebase Admin SDK
│   └── client.ts        # Firebase Client SDK
├── types/               # TypeScript type definitions
├── constants/           # Application constants
├── public/              # Static assets (logos, covers, avatars)
└── .env.local          # Environment variables
```

### Key Components
1. **agent.tsx**: Core voice interview component handling VAPI integration
2. **AuthForm.tsx**: Authentication form supporting sign-in/sign-up
3. **InterviewCard.tsx**: Displays interview information with company branding
4. **Avatar.tsx**: User avatar management with multiple storage options
5. **ProfileClient.tsx**: User profile management interface

## Core Features

### 1. Voice-Powered AI Interviews
- Real-time voice conversations using VAPI
- GPT-4 powered interview questions and responses
- Professional interviewer persona with structured question flow
- Support for technical and behavioral interviews

### 2. Interview Management
- Interview generation based on user preferences
- Dynamic interview questions based on role, level, and tech stack
- Company-specific interview templates
- Interview history and progress tracking

### 3. Comprehensive Feedback System
- AI-generated detailed feedback after interviews
- Scored categories: Communication Skills, Technical Knowledge, Problem Solving, Cultural Fit, Confidence and Clarity
- Strengths and areas for improvement identification
- Final assessment with actionable insights

### 4. User Management
- Firebase Authentication with email/password
- Custom session management using Firebase Admin SDK
- User profiles with avatar support (Firebase Storage, ImgBB, base64)
- Interview history and statistics

### 5. Tech Stack Recognition
- Extensive technology mapping system (90+ technologies)
- Visual tech stack representation with logos
- Company-specific branding and cover images

## Database Schema (Firestore)

### Collections

#### Users Collection
```typescript
interface User {
  name: string;
  email: string;
  id: string;
  avatarUrl?: string; // Firebase Storage URL, ImgBB URL, or base64
}
```

#### Interviews Collection
```typescript
interface Interview {
  id: string;
  userId: string;
  role: string;
  level: string;
  type: string;
  questions: string[];
  techstack: string[];
  company?: string | null;
  coverImage?: string;
  finalized: boolean;
  createdAt: string;
}
```

#### Feedback Collection
```typescript
interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}
```

## Environment Configuration

Required environment variables (.env.local):
- `FIREBASE_PROJECT_ID`: Firebase project identifier
- `FIREBASE_PRIVATE_KEY`: Firebase Admin SDK private key
- `FIREBASE_CLIENT_EMAIL`: Firebase service account email
- `GOOGLE_GENERATIVE_AI_API_KEY`: Google AI API key
- `NEXT_PUBLIC_VAPI_WEB_TOKEN`: VAPI web token
- `NEXT_PUBLIC_VAPI_WORKFLOW_ID`: VAPI workflow ID
- `NEXT_PUBLIC_IMGBB_API_KEY`: ImgBB API key for image hosting

## Development & Deployment

### Scripts Available
- `npm run dev`: Development server with Turbopack
- `npm run build`: Production build
- `npm run start`: Production server
- `npm run lint`: ESLint code linting

### Configuration Notes
- ESLint and TypeScript errors ignored during builds
- Dark mode support with custom bee-themed colors
- Firebase Storage rules configured for user uploads
- Custom CORS configuration for API endpoints

## Testing Framework
- **Current**: No testing framework detected
- **Default Target**: Playwright (as per workflow requirements)

targetFramework: Playwright