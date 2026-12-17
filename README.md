# MentorAI — Personalized AI Voice Learning Platform

MentorAI is a full-stack AI voice learning web application built with Next.js App Router, JavaScript/JSX, Tailwind CSS, Supabase Auth & Postgres, and the official ElevenLabs React SDK. Users create personalized AI tutors across academic, language, technology, career, lifestyle, and custom domains, conduct real-time voice conversations driven by server-authorized ElevenLabs sessions, and revisit searchable conversation transcripts.

## Features

- **Google & GitHub Authentication**: Supabase SSR OAuth authentication with automatic profile provisioning, session refresh via Next.js `proxy.js`, and Row Level Security.
- **Data-Driven Learning Categories**: 28+ built-in learning subjects across Education, Languages, Technology, Professional Skills, Lifestyle, and Custom Tutor workflows with search and filtering.
- **Dynamic Multi-Step Tutor Wizard**: Category-specific onboarding inputs mapped automatically into ElevenLabs agent dynamic variables (`user_name`, `learning_category`, `skill_level`, `learning_goal`, `preferred_language`, `teaching_style`, `focus_areas`, `session_duration`).
- **Real-Time Voice Conversation Studio**: Powered by `@elevenlabs/react` (`ConversationProvider` and granular audio/status hooks), featuring an audio-reactive AI voice orb, live microphone mute/unmute controls, text messaging fallback, real duration countdown, and expandable live transcript panel.
- **Privacy & Conversation History**: Explicit transcript saving consent before storage, zero raw audio archiving by default, full-text and metadata filtering across past sessions, `.txt` transcript export, individual/bulk deletion, and ElevenLabs HMAC-verified post-call webhook reconciliation.
- **Usage Limits & Safety Guards**: Server-enforced daily session and voice minute quotas, concurrent active session conflict prevention, educational-only guidance notice for fitness/wellness subjects, and Light / Dark / System theming without flash on initial load.

## Technology Stack

- **Framework**: Next.js (App Router, JavaScript/JSX)
- **Styling & UI**: Tailwind CSS v4, Radix UI primitives, Framer Motion, Lucide React, Sonner
- **Authentication & Database**: Supabase Auth, Supabase Postgres with RLS, `@supabase/ssr`
- **Conversational AI Voice**: `@elevenlabs/react` (WebSocket voice + real audio level/frequency inspection)
- **Deployment Target**: Vercel (Node.js runtime) & GitHub

## Architecture

```text
app/
  (app)/                 Authenticated workspace routes wrapped in SSR guard + AppShell
    dashboard/           Personalized workspace overview and real learning statistics
    explore/             Category search and group filtering
    tutors/              Saved tutor library, dynamic wizard (/tutors/new), configuration (/tutors/[id])
    session/[id]/        Live ElevenLabs voice studio and transcript panel
    history/             Filterable session history and full transcripts (/history/[id])
    settings/            Profile, language, theme, quota overview, consent, and deletion controls
  api/                   Server-side route handlers (health, profile, tutors, sessions, messages, history, account, ElevenLabs webhook)
  auth/                  OAuth callback & error handling
  login/, privacy/       Public authentication and data privacy documentation
components/              Modular UI primitives and feature components
config/                  Limits, navigation definitions, and data-driven category schemas
contexts/                ThemeProvider and AuthProvider
hooks/                   useAudioLevels, useSessionTimer, useTranscriptSync, useDebounce
lib/                     Supabase SSR/admin/proxy helpers, validation, rate limiting, ElevenLabs server utilities
services/                Server database access layer scoped to authenticated user sessions
supabase/migrations/     Version-controlled Postgres schema and RLS policies
```

## Environment Variables

Copy `.env.example` to `.env.local` and configure the following values:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=

ELEVENLABS_API_KEY=
ELEVENLABS_AGENT_ID=
ELEVENLABS_WEBHOOK_SECRET=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Optional quota overrides:

- `MENTORAI_DAILY_MAX_SESSIONS` (default: `10`)
- `MENTORAI_DAILY_MAX_MINUTES` (default: `60`)
- `MENTORAI_MAX_SESSION_DURATION_MINUTES` (default: `30`)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` with your Supabase and ElevenLabs credentials.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Database & OAuth Setup (Supabase)

1. Apply `supabase/migrations/20261217124345_initial_schema.sql` to your Supabase project using the Supabase SQL Editor or CLI (`supabase db push`).
2. In **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:3000` (or your Vercel production URL).
   - Add Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://<your-vercel-domain>/auth/callback`
3. In **Authentication → Sign In / Providers**:
   - Enable **Google** with Client ID & Secret from Google Cloud Console using Authorized Redirect URI:
     `https://<your-supabase-project-ref>.supabase.co/auth/v1/callback`
   - Enable **GitHub** with Client ID & Secret from GitHub Developer Settings using Authorization Callback URL:
     `https://<your-supabase-project-ref>.supabase.co/auth/v1/callback`
4. Copy your project URL, Publishable Key, and Secret Key from **Project Settings → API Keys**.

## ElevenLabs Agent Setup

MentorAI reuses a single ElevenLabs Conversational AI Agent configured with dynamic variables in its system prompt and first message:

- `{{user_name}}`
- `{{learning_category}}`
- `{{skill_level}}`
- `{{learning_goal}}`
- `{{preferred_language}}`
- `{{teaching_style}}`
- `{{focus_areas}}`
- `{{session_duration}}`

To enable server-verified post-call transcript reconciliation and automatic AI summaries:

1. In your ElevenLabs Conversational AI settings, configure a Post-Call Webhook pointing to:
   `https://<your-domain>/api/webhooks/elevenlabs`
2. Set `ELEVENLABS_WEBHOOK_SECRET` to the webhook HMAC signing secret.

## Vercel Deployment

1. Connect the repository to Vercel and add all required environment variables for **Production** (and Preview if testing branches).
2. Keep `ELEVENLABS_API_KEY`, `ELEVENLABS_WEBHOOK_SECRET`, and `SUPABASE_SECRET_KEY` server-only (never prefixed with `NEXT_PUBLIC_`).
3. Update `NEXT_PUBLIC_APP_URL` and Supabase Redirect URLs to match your live Vercel domain after initial verification.